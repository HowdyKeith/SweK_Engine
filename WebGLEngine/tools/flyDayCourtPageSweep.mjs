// WebGLEngine/tools/flyDayCourtPageSweep.mjs -- the sabotage sweep of A Day in the Life, stage 13b, the courtship on the page (brain/FLY_DAY_DEMO_WIP.md section 26): MUTANTS against the pure
// gate tools/ship/flyDayCourtPage-selfcheck.mjs, PAGE_MUTANTS against the page gate's stage-13b sections (tools/ship/flyDayRun-selfcheck.mjs --13b-only; needs a browser, skipped with a note where
// there is none). Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn its gate red. Before any mutant, each gate swept is run unmutated
// and must be green.
//   node tools/flyDayCourtPageSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants; P1.. for the page's)] [--pure | --page (one list only)] [--part i/k (every
//   k-th mutant from the i-th, 1-based: k copies of the engine can sweep at once, each its own)]
// RUN IT IN A COPY OF THE ENGINE (it writes the files it mutates). No mutant here makes a gate compute or read a registered stage-13b courtship, or open 13a's node record (13b's registered input).
// The pure gate reads no real circuit: its circuits, lives and LIF seeds are made up, the command's runDay13b and main run only on a scripted page, and the reader only on made-up records and
// files. The page gate computes 13a's try-out courtships 0 and 1 (the chase's try-out lives 0 and 1, LIF seeds 1700000001 and 1700007920), in the page and by the 13a runner in node, and courtship
// 50 of the act (no stage-13b row reads courtships 10 to 99) for the few hundred ticks it plays before it is stopped. The mutants that would route a try-out to the registered courtships (the page
// module's courtshipsOf, the command's try-out flag and courtships) are in the pure list only; no page mutant touches Stop, the pace, or a try-out's courtships or seeds, and the act's courtship
// mutants choose courtships 51 and up.
// Left out as equal on every real use (2026-12-24, by reading the code): the act's draw at the end, "|| court.done" (every is 10 or 1, and both divide 6000); the samples' sha256 by samplesShaOf
// from the ear's own drives in place of the ear's bytes (equal whenever the ear's samples are its drives' samples, which SOUND checks from the page's file); Object.is for !== and !(d <= tol) for
// d > tol in compareWays (they differ only on -0 and NaN, which JSON carries as 0 and null); a whole-number field moved between "exactly" and "within 1e-9" (two integers within 1e-9 are equal);
// FILES's "courtships, not 10" by < for !== (a longer list misses on its eleventh courtship's k); and the kit's files' sha256s from the list asked for in place of the bytes' own (equal once the
// bytes' sha256 is checked against it). And, found green in the first sweep (its M33): the try-outs' "every tick" by the registered rule alone, "tryout ? true :" dropped from courtshipsOf. The
// try-outs are courtships 0 and 1, which the registered rule keeps in full too, so no run can tell the two apart. M33 is now "tryout ? false :" (the try-outs not kept in full) instead.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyDayCourtPage-selfcheck.mjs"), PAGE = path.join(ENG, "tools", "ship", "flyDayRun-selfcheck.mjs");
const CPM = "brain/flyDayCourtPage.mjs", AG = "tools/flyDayStage13bAgg.mjs", CMD = "tools/ship/flyDay.mjs", HTML = "fly-day.html";
export const MUTANTS = [
    // flyDayCourtPage: section 26's constants
    [CPM, 'registeredAt: "eb0ba240d"', 'registeredAt: "eb0ba240e"'],
    [CPM, 'section: 26, registeredAt', 'section: 25, registeredAt'],
    [CPM, 'integrity: Object.freeze(["FILES"])', 'integrity: Object.freeze(["FILES", "PAGE"])'],
    [CPM, 'weighed: Object.freeze(["PAGE", "SOUND", "D3-COURT"])', 'weighed: Object.freeze(["PAGE", "SOUND"])'],
    [CPM, 'claim: "ON-PAGE" })', 'claim: "ON-PAGES" })'],
    [CPM, 'forecasts: Object.freeze({ FILES: 0.97,', 'forecasts: Object.freeze({ FILES: 0.95,'],
    [CPM, 'PAGE: 0.85, SOUND: 0.92,', 'PAGE: 0.80, SOUND: 0.92,'],
    [CPM, 'PAGE: 0.85, SOUND: 0.92,', 'PAGE: 0.85, SOUND: 0.90,'],
    [CPM, '"D3-COURT": 0.80, "ON-PAGE": 0.65 })', '"D3-COURT": 0.85, "ON-PAGE": 0.65 })'],
    [CPM, '"D3-COURT": 0.80, "ON-PAGE": 0.65 })', '"D3-COURT": 0.80, "ON-PAGE": 0.60 })'],
    [CPM, 'round: "fly-day-stage13b",', 'round: "fly-day-stage13a",'],
    [CPM, 'courtships: range(0, 10), full: K.COURT.full, tryouts: range(0, 2),', 'courtships: range(0, 9), full: K.COURT.full, tryouts: range(0, 2),'],
    [CPM, 'courtships: range(0, 10), full: K.COURT.full, tryouts: range(0, 2),', 'courtships: range(0, 10), full: Object.freeze([0]), tryouts: range(0, 2),'],
    [CPM, 'courtships: range(0, 10), full: K.COURT.full, tryouts: range(0, 2),', 'courtships: range(0, 10), full: K.COURT.full, tryouts: range(1, 1),'],
    [CPM, 'every: 10, tol: 1e-9,', 'every: 5, tol: 1e-9,'],
    [CPM, 'every: 10, tol: 1e-9,', 'every: 10, tol: 1e-8,'],
    [CPM, 'bounds: Object.freeze({ median: 10, p95: 20 })', 'bounds: Object.freeze({ median: 10, p95: 25 })'],
    [CPM, 'bounds: Object.freeze({ median: 10, p95: 20 })', 'bounds: Object.freeze({ median: 12, p95: 20 })'],
    [CPM, 'timedWay: "b",', 'timedWay: "a",'],
    [CPM, 'commit: "f8c411031"', 'commit: "f8c411032"'],
    [CPM, 'b2a00768c1f9c5d2" })', 'b2a00768c1f9c5d3" })'],
    [CPM, 'page: "brain/flyDay-stage13b-page.json"', 'page: "brain/flyDay-stage13b.page.json"'],
    [CPM, 'gfMark: "her Giant Fiber: no takeoff (13)",', 'gfMark: "her Giant Fiber: no takeoff",'],
    [CPM, 'there is no female connectome. Her slowing', 'there is no female connectome yet. Her slowing'],
    [CPM, 'here it is drawn and moves nothing.",', 'here it moves nothing.",'],
    [CPM, '"brain/flyDaySongShow.mjs", "brain/flyDayChaseShow.mjs", "brain/lifShiuWgsl.mjs",', '"brain/flyDaySongShow.mjs", "brain/lifShiuWgsl.mjs",'],
    [CPM, '...["a", "twoStep", "joOut"].map((key) => K.COURT.circuits[key].file)]);', '...["a", "twoStep"].map((key) => K.COURT.circuits[key].file)]);'],
    [CPM, '"tools/ship/webgpuHarness.mjs", "fly-day.html",', '"tools/ship/webgpuHarness.mjs",'],
    [CPM, '"brain/lc10Places.mjs", "brain/rl/odorEnv.mjs", "tools/ship/flyDay.mjs",', '"brain/lc10Places.mjs", "tools/ship/flyDay.mjs",'],
    [CPM, 'export const ROWS = Object.freeze(["FILES", "PAGE", "SOUND", "D3-COURT"]);', 'export const ROWS = Object.freeze(["FILES", "PAGE", "D3-COURT", "SOUND"]);'],
    [CPM, 'export const PATH_FIELDS = Object.freeze([...C.TRACE_FIELDS, "ph", "v"]);', 'export const PATH_FIELDS = Object.freeze([...C.TRACE_FIELDS, "ph"]);'],
    // the courtships (pure only: a try-out routed to the registered courtships is seen here, where nothing is run on them)
    [CPM, 'const lives = tryout ? C.DAY_CHASE.tryout : C.DAY_CHASE.lives,', 'const lives = C.DAY_CHASE.lives,'],
    [CPM, 'full: tryout ? true : COURT_PAGE.full.includes(k) }));', 'full: tryout ? false : COURT_PAGE.full.includes(k) }));'],
    [CPM, 'lifSeed: K.courtSeedOf(lives[k]),', 'lifSeed: K.courtSeedOf(lives[k]) + 1,'],
    // the kit
    [CPM, 'if (!r.ok) throw new Error(`flyDayCourtPage.courtKitOf:', 'if (false) throw new Error(`flyDayCourtPage.courtKitOf:'],
    [CPM, 'if (sha !== want.sha256) throw new Error(', 'if (false) throw new Error('],
    [CPM, 'K.circuitBOf(got.a.json, got.twoStep.json, got.joOut.json)', 'K.circuitBOf(got.a.json, got.joOut.json, got.twoStep.json)'],
    [CPM, 'lib = C.wiringOf(K.COURT.wiring);', 'lib = C.wiringOf("fly:lateral");'],
    [CPM, 'a: SG.modelOf(got.a.json), b: SG.modelOf(cb),', 'a: SG.modelOf(got.a.json), b: SG.modelOf(got.a.json),'],
    [CPM, 'added: cb.added, counts: cb.counts,', 'added: cb.added.slice(1), counts: cb.counts,'],
    [CPM, 'const want = files[key], r = await fetchFn(root + want.file);', 'const want = files[key], r = await fetchFn(root + "/" + want.file);'],
    // the courtship a tick at a time
    [CPM, 'if (typeof S !== "function") throw new Error("flyDayCourtPage.Courtship: S', 'if (false) throw new Error("flyDayCourtPage.Courtship: S'],
    [CPM, 'const v = K.stepOf(this.heard), k = this.life.advance(this.S, v);', 'const v = K.stepOf(this.heard + 1), k = this.life.advance(this.S, v);'],
    [CPM, 'if (v !== C.DAY_CHASE.passerStepCm) this.stepsOff++;', 'if (false) this.stepsOff++;'],
    [CPM, 'x = this.ear.tick(k.sings ? k.r : Infinity, k.eh);', 'x = this.ear.tick(k.r, k.eh);'],
    [CPM, 'this.groups[g][s]++;', 'this.groups[g][s] = 1;'],
    [CPM, 'this.first[g][s] = { tick: k.t, step,', 'this.first[g][s] = { tick: k.t + 1, step,'],
    [CPM, 'if (g === "relay") relay++;', 'if (g === "a1") relay++;'],
    [CPM, 'if (s === "L") gfL++; else if (s === "R") gfR++;', 'if (s === "L") gfR++; else if (s === "R") gfL++;'],
    [CPM, 'if (relay > 0) { this.heard++; this.relayTicks.push(k.t); }', 'if (relay > 1) { this.heard++; this.relayTicks.push(k.t); }'],
    [CPM, 'for (const f of K.COURT_FIELDS) this.cols[f].push(k[f]);', 'for (const f of K.COURT_FIELDS.slice(1)) this.cols[f].push(k[f]);'],
    [CPM, 'this.cols.sL.push(x.sL); this.cols.sR.push(x.sR);', 'this.cols.sL.push(x.sL); this.cols.sR.push(x.sL);'],
    [CPM, 'this.cols.gfL.push(gfL); this.cols.gfR.push(gfR);', 'this.cols.gfL.push(gfR); this.cols.gfR.push(gfL);'],
    [CPM, 'sung: w.sung, stepSum: w.stepSum }));', 'sung: w.sung }));'],
    [CPM, 'H: this.heard / K.COURT.hWindow };', 'H: this.heard / (K.COURT.hWindow - 1) };'],
    [CPM, 'Array.from(this.ear.st.counts.subarray(this.countsFrom))', 'Array.from(this.ear.st.counts.subarray(this.countsFrom + 1))'],
    [CPM, 'relay: { ticks: this.relayTicks.length, list: this.relayTicks }', 'relay: { ticks: this.relayTicks.length - 1, list: this.relayTicks }'],
    // a way's record
    [CPM, 'if (!r.trace) throw new Error("flyDayCourtPage.wayRecordOf:', 'if (false) throw new Error("flyDayCourtPage.wayRecordOf:'],
    [CPM, 'r.trace[f].slice(0, K.COURT.chaseTicks)', 'r.trace[f].slice(0, K.COURT.chaseTicks - 1)'],
    [CPM, 'path = JSON.stringify(Object.fromEntries(PATH_FIELDS.map((f) => [f, r.trace[f]])));', 'path = JSON.stringify(Object.fromEntries(C.TRACE_FIELDS.map((f) => [f, r.trace[f]])));'],
    [CPM, 'sha256: await shaText(JSON.stringify(r.relay.list)) }', 'sha256: await shaText(String(r.relay.list)) }'],
    [CPM, '...(full ? { trace: r.trace } : {})', '...({ trace: r.trace })'],
    // the samples
    [CPM, 'if (!(sL && sR && sL.length === sR.length)) throw', 'if (!(sL && sR)) throw'],
    [CPM, 'L[i] = gain * dL * w; R[i] = gain * dR * w;', 'L[i] = gain * dL * w; R[i] = gain * dL * w;'],
    [CPM, 'const A = SG.TIMING.samplesPerTick, n = sL.length,', 'const A = SG.TIMING.samplesPerTick - 1, n = sL.length,'],
    [CPM, 'return SS.sha256Of([new Uint8Array(L.buffer, L.byteOffset, L.byteLength), new Uint8Array(R.buffer, R.byteOffset, R.byteLength)]);', 'return SS.sha256Of([new Uint8Array(R.buffer, R.byteOffset, R.byteLength), new Uint8Array(L.buffer, L.byteOffset, L.byteLength)]);'],
    // the views
    [CPM, '"he sings" : "he is silent (more than 1 cm away)"', '"he sings" : "he is silent"'],
    [CPM, 'g.arc(X(L.px), Y(L.py), k * K.COURT.singCm, 0, 2 * Math.PI)', 'g.arc(X(L.px), Y(L.py), 2 * k * K.COURT.singCm, 0, 2 * Math.PI)'],
    [CPM, 'green ring: 1 cm round her, where he sings"', 'green ring: round her, where he sings"'],
    [CPM, 'H = ${heard} heard ticks / ${K.COURT.hWindow}', 'H = ${heard} heard ticks of ${K.COURT.hWindow}'],
    [CPM, 'if (g === "gf" && !marked) { marked = true;', 'if (g === "gf") { marked = true;'],
    [CPM, 'if (c.tick % 2 === 0) { trail.push', 'if (c.tick % 3 === 0) { trail.push'],
    [CPM, 'vs.push(st.k.v); if (st.relay > 0) heardAt.push(st.k.t);', 'vs.push(st.k.v); if (st.relay > 1) heardAt.push(st.k.t);'],
    [CPM, 'panel = way !== "off" && canvases.ear ? courtPanelOf(', 'panel = canvases.ear ? courtPanelOf('],
    [CPM, 'if (g.step) drawHerStep(g.step,', 'if (false) drawHerStep(g.step,'],
    [CPM, 'if (g.top) drawCourtTop(g.top,', 'if (false) drawCourtTop(g.top,'],
    [CPM, 'if (g.circuit) D.drawCircuit(g.circuit,', 'if (false) D.drawCircuit(g.circuit,'],
    [CPM, 'trail = [[L.x, L.y]], ptrail = [[L.px, L.py]],', 'trail = [], ptrail = [[L.px, L.py]],'],
    // the act's loop
    [CPM, 'if (!kit || typeof kit.S !== "function" || !kit.a || !kit.b) throw', 'if (!kit) throw'],
    [CPM, 'for (const w of ways) if (!K.WAYS.includes(w)) throw', 'for (const w of ways) if (false) throw'],
    [CPM, 'countsFrom: w === "b" ? kit.a.n : null,', 'countsFrom: w === "b" ? kit.a.n + 1 : null,'],
    [CPM, 'samples: !!model });', 'samples: false });'],
    [CPM, 'whole.push(now() - t0); ear.push(t2 - t1);', 'whole.push(t2 - t0); ear.push(t2 - t1);'],
    [CPM, 'whole.push(now() - t0); ear.push(t2 - t1);', 'whole.push(now() - t0); ear.push(t2 - t0);'],
    [CPM, 'else if (court.tick % every === 0) await yieldNow();', 'else if (court.tick % (2 * every) === 0) await yieldNow();'],
    [CPM, 'if (views && early) views.draw(court);', 'if (false) views.draw(court);'],
    [CPM, 'way.early = early;', 'way.early = false;'],
    [CPM, 'sR: Array.from(court.ear.sR.subarray(0, n)) };', 'sR: Array.from(court.ear.sL.subarray(0, n)) };'],
    [CPM, 'enumerable: false });', 'enumerable: true });'],
    [CPM, 'way.ms = { whole, ear: model ? ear : null };', 'way.ms = { whole, ear };'],
    [CPM, 'if (onWay) await onWay(rec, w);', 'if (false) await onWay(rec, w);'],
    [CPM, 'lifSeed: c.lifSeed, full: !!c.full };', 'lifSeed: c.lifSeed, full: true };'],
    [CPM, 'panel, state: Object.freeze({ trail, ptrail, vs, heardAt }),', 'panel, state: Object.freeze({ trail: ptrail, ptrail, vs, heardAt }),'],
    // the words
    [CPM, '${x.early ? ` (stopped after ${x.ticks} ticks)` : ""}', '${x.early ? " (stopped)" : ""}'],
    [CPM, 'her step 0.02 cm throughout; ${s.stood} ticks standing', 'her step 0.02 cm throughout; ${s.never} ticks standing'],
    [CPM, '(x.her.lateSum / x.her.late).toFixed(5)', '(x.her.lateSum / x.her.late).toFixed(4)'],
    [CPM, '(${COURT_PAGE.gfMark}: drawn, not wired)', '(${COURT_PAGE.gfMark})'],
    [CPM, '${x.counts.filter((n) => n > 0).length} of the', '${x.counts.filter((n) => n > 1).length} of the'],
    [CPM, 'x.samples.slice(0, 12)', 'x.samples.slice(0, 8)'],
    [CPM, ': "no scored tick yet";', ': "no scored tick";'],
    // PAGE's rule
    [CPM, 'exact: Object.freeze(["seed", "inFront", "scored", "first", "never", "stood", "sung", "sungScored"]), near: Object.freeze(["share", "sumAbsE", "least"])', 'exact: Object.freeze(["seed", "inFront", "scored", "first", "never", "stood", "sung", "sungScored", "share"]), near: Object.freeze(["sumAbsE", "least"])'],
    [CPM, 'windows: Object.freeze({ exact: Object.freeze(["ticks", "inFront", "sung"]), near: Object.freeze(["stepSum"]) }),', 'windows: Object.freeze({ exact: Object.freeze(["ticks", "inFront", "sung", "stepSum"]), near: Object.freeze([]) }),'],
    [CPM, 'her: Object.freeze({ exact: Object.freeze(["late", "stepsOff", "heard"]), near: Object.freeze(["stepSum", "lateSum", "H"]) }),', 'her: Object.freeze({ exact: Object.freeze(["late", "stepsOff", "heard", "H"]), near: Object.freeze(["stepSum", "lateSum"]) }),'],
    [CPM, 'first: Object.freeze({ exact: Object.freeze(["tick", "step", "sings"]), near: Object.freeze(["r", "eh"]) }),', 'first: Object.freeze({ exact: Object.freeze(["tick", "step", "sings", "r"]), near: Object.freeze(["eh"]) }),'],
    [CPM, 'trace: Object.freeze({ exact: Object.freeze(["walk", "sings"]),', 'trace: Object.freeze({ exact: Object.freeze(["walk", "sings", "eh"]),'],
    [CPM, '"px", "py", "r", "ph", "eh", "v"]) }),', '"px", "py", "r", "ph", "eh"]) }),'],
    [CPM, 'ear: Object.freeze(["relay", "gfL", "gfR", "sL", "sR"]),', 'ear: Object.freeze(["relay", "gfL", "gfR", "sL"]),'],
    [CPM, 'notCompared: Object.freeze(["c1Sha800", "pathSha", "chase4aSha800"]),', 'notCompared: Object.freeze(["c1Sha800", "pathSha"]),'],
    [CPM, 'if (why.length < 8) why.push(', 'if (why.length < 4) why.push('],
    [CPM, 'const d = Math.abs(a - b); if (!(d <= tol)) miss(p, a, b);', 'const d = Math.abs(a - b); if (!(d <= 3 * tol)) miss(p, a, b);'],
    [CPM, 'if (!worst[f] || d > worst[f].d) worst[f] = { d, where: at(p) };', 'if (!worst[f]) worst[f] = { d, where: at(p) };'],
    [CPM, '{ if (!Object.is(a, b)) miss(p, a, b); return; }', '{ return; }'],
    [CPM, 'for (const f of Object.keys(A)) if (!rule.exact.includes(f) && !rule.near.includes(f)) miss(', 'for (const f of Object.keys(B)) if (!rule.exact.includes(f) && !rule.near.includes(f)) miss('],
    [CPM, 'typeof B !== "object") { miss(p, A, B); return; }', 'typeof B !== "object") { return; }'],
    [CPM, 'why.push(at("missing")); return { ok: false, why, worst };', 'why.push(at("missing")); return { ok: true, why, worst };'],
    [CPM, '|| node.windows.length !== page.windows.length) miss("windows",', ') miss("windows",'],
    [CPM, 'exact("relay.ticks", node.relay.ticks, page.relay.ticks); exact("relay.sha256", node.relay.sha256, page.relay.sha256); }', 'exact("relay.ticks", node.relay.ticks, page.relay.ticks); }'],
    [CPM, 'exact("ticks", node.ticks, page.ticks);', 'exact("ticks", node.ticks, node.ticks);'],
    [CPM, 'deep("groups", node.groups, page.groups); deep("counts", node.counts, page.counts);', 'deep("groups", node.groups, page.groups);'],
    [CPM, 'else byRule(`first.${g}.${s}`, "first", a, b, RULE.first);', 'else exact(`first.${g}.${s}`, a.tick, b.tick);'],
    [CPM, 'for (const g of SG.SONG.recorded) for (const s of K.SIDE_KEYS) {', 'for (const g of SG.SONG.recorded) for (const s of ["L", "R"]) {'],
    [CPM, 'exact("counts", node.counts, page.counts); exact("first", node.first, page.first); }', 'exact("counts", node.counts, page.counts); }'],
    [CPM, 'const exactF = [...RULE.trace.exact, ...(song ? RULE.trace.ear : [])]', 'const exactF = [...RULE.trace.exact, ...RULE.trace.ear]'],
    [CPM, 'if (!A || !B) miss("trace (every tick)", !!A, !!B);', 'if (!A || !B) void 0;'],
    [CPM, 'for (const f of Object.keys(A)) if (!exactF.includes(f) && !nearF.includes(f)) miss(', 'for (const f of []) if (!exactF.includes(f) && !nearF.includes(f)) miss('],
    [CPM, 'A[f].length !== T || B[f].length !== T)', 'A[f].length !== T)'],
    [CPM, 'for (const f of exactF) exact(`tick ${t} ${f}`, A[f][t], B[f][t]);', 'for (const f of exactF.slice(1)) exact(`tick ${t} ${f}`, A[f][t], B[f][t]);'],
    [CPM, 'exact(`tick ${t} in front`, Math.abs(A.e[t]) <= o, Math.abs(B.e[t]) <= o);', 'void o;'],
    [CPM, 'if (lengths) for (let t = 0; t < T; t++) {', 'if (lengths) for (let t = 1; t < T; t++) {'],
    [CPM, 'return { ok: why.length === 0, why, worst };', 'return { ok: why.length <= 1, why, worst };'],
    // the rows, the claim, the score
    [CPM, 'FILES: files === true,', 'FILES: !!files,'],
    [CPM, 'PAGE: pageOf === n && page === n,', 'PAGE: page === pageOf,'],
    [CPM, 'SOUND: soundOf === 2 * n && sound === 2 * n,', 'SOUND: sound === soundOf,'],
    [CPM, 'median <= B.median && p95 <= B.p95 };', 'median < B.median && p95 <= B.p95 };'],
    [CPM, 'median <= B.median && p95 <= B.p95 };', 'median <= B.median && p95 < B.p95 };'],
    [CPM, '"D3-COURT": isNum(median) && isNum(p95) && median', '"D3-COURT": isNum(median) && median'],
    [CPM, 'COURT_PAGE.registration.weighed.every((r) => rows[r] === true)', 'COURT_PAGE.registration.weighed.some((r) => rows[r] === true)'],
    [CPM, 'return { weighed: false, "ON-PAGE": "NOT WEIGHED" };', 'return { weighed: false, "ON-PAGE": "NOT SUPPORTED" };'],
    [CPM, 'keys = claim.weighed ? [...ROWS, "ON-PAGE"] : ["FILES"];', 'keys = claim.weighed ? [...ROWS] : ["FILES"];'],
    [CPM, '(F[k] - (came(k) ? 1 : 0)) ** 2', 'Math.abs(F[k] - (came(k) ? 1 : 0))'],
    [CPM, 'came = (k) => (k === "ON-PAGE" ? claim["ON-PAGE"] === "SUPPORTED" : rows[k] === true)', 'came = (k) => rows[k] === true'],
    [CPM, 'score: keys.reduce((s, k) => s + each[k], 0) / keys.length', 'score: keys.reduce((s, k) => s + each[k], 0) / 5'],
    // the reader: a way's record whole
    [AG, 'if (x.ticks !== T || x.early !== false) why.push(', 'if (x.ticks !== T) why.push('],
    [AG, 'x.windows.length !== T / K.COURT.windowTicks', 'x.windows.length < 1'],
    [AG, '!int(x.relay.ticks) || !hex64(x.relay.sha256)) why.push("the scores', '!int(x.relay.ticks)) why.push("the scores'],
    [AG, 'if (!hex64(x.c1Sha800) || !hex64(x.pathSha)) why.push', 'if (!hex64(x.c1Sha800)) why.push'],
    [AG, 'if (!hex64(x.c1Sha800) || !hex64(x.pathSha)) why.push', 'if (!hex64(x.pathSha)) why.push'],
    [AG, 'if (!x.ms || !numList(x.ms.whole, T, 0) ||', 'if (!x.ms || !Array.isArray(x.ms.whole) ||'],
    [AG, '(song ? !numList(x.ms.ear, T, 0) : x.ms.ear !== null)', '(song ? !numList(x.ms.ear, T, 0) : false)'],
    [AG, '!numList(x.drives.sL, T, 0, 1) || !numList(x.drives.sR, T, 0, 1) ||', '!numList(x.drives.sL, T, 0, 1) ||'],
    [AG, ' || ![...x.drives.sL, ...x.drives.sR].every((v) => Math.fround(v) === v)) why.push(', ') why.push('],
    [AG, `if (!hex64(x.samples)) why.push("the samples' sha256");`, `if (!x.samples) why.push("the samples' sha256");`],
    [AG, 'if (!x.groups || !x.first) why.push("the groups or first spikes");', 'if (!x.groups) why.push("the groups or first spikes");'],
    [AG, '} else if (x.drives !== undefined || x.samples !== undefined || x.groups !== null || x.first !== null) why.push(', '} else if (x.drives !== undefined) why.push('],
    [AG, '[...K.COURT_FIELDS, ...(song ? K.EAR_FIELDS : [])].some(', '[...K.COURT_FIELDS].some('],
    [AG, 'x.trace[f].length !== T)) why.push("every tick");', 'x.trace[f].length < 1)) why.push("every tick");'],
    [AG, 'else if (x.trace !== undefined) why.push("every tick, on a courtship that is not 0 or 1");', 'else if (false) why.push("every tick, on a courtship that is not 0 or 1");'],
    // the reader: FILES
    [AG, 'if (P.round !== X.round || P.section', 'if (P.section'],
    [AG, '|| P.section !== X.registration.section || P.path', '|| P.path'],
    [AG, '|| P.path !== "page" || !P.registration', '|| !P.registration'],
    [AG, '|| !P.registration || P.registration.registeredAt !== X.registration.registeredAt) miss.push', '|| !P.registration) miss.push'],
    [AG, 'if (P.tryout !== false) miss.push', 'if (P.tryout === true) miss.push'],
    [AG, 'P.files[key].sha256 !== want[key].sha256 || P.files[key].file !== want[key].file) miss.push', 'P.files[key].sha256 !== want[key].sha256) miss.push'],
    [AG, 'for (const key of ["a", "twoStep", "joOut"]) if (!P.files', 'for (const key of ["a", "twoStep"]) if (!P.files'],
    [AG, 'if (!ca || ca.cells !== counts.a.cells || ca.edges !== counts.a.edges) miss.push', 'if (!ca || ca.cells !== counts.a.cells) miss.push'],
    [AG, 'cb.edges !== counts.b.edges || cb.added !== counts.added) miss.push', 'cb.edges !== counts.b.edges) miss.push'],
    [AG, 'if (!cb || cb.cells !== counts.b.cells || cb.edges', 'if (!cb || cb.edges'],
    [AG, '|| cb.edges !== counts.b.edges ||', '||'],
    [AG, 'if (nodeSha !== nodeWant) miss.push', 'if (!hex64(nodeSha)) miss.push'],
    [AG, 'if (!c || c.k !== k || c.seed', 'if (!c || c.seed'],
    [AG, '|| c.seed !== C.DAY_CHASE.lives[k] || c.lifSeed', '|| c.lifSeed'],
    [AG, '|| c.lifSeed !== K.courtSeedOf(C.DAY_CHASE.lives[k]) || c.full', '|| c.full'],
    [AG, '|| c.full !== full) { miss.push(', ') { miss.push('],
    [AG, 'const why = wayWhy(c[w], { full, song: w !== "off" }); if (why.length)', 'const why = wayWhy(c[w], { full, song: w === "b" }); if (why.length)'],
    [AG, 'if (!Array.isArray(P.pageErrors) || P.pageErrors.length) miss.push', 'if (Array.isArray(P.pageErrors) && P.pageErrors.length) miss.push'],
    [AG, 'return { held: miss.length === 0, miss };', 'return { held: miss.length <= 1, miss };'],
    // the reader: PAGE, SOUND, D3-COURT
    [AG, 'n && n.seed === c.seed && n.lifSeed === c.lifSeed ? CP.compareWays(', 'n ? CP.compareWays('],
    [AG, '{ full: fullKs.includes(c.k), song: w !== "off", k: c.k, way: w })', '{ full: false, song: w !== "off", k: c.k, way: w })'],
    [AG, '{ full: fullKs.includes(c.k), song: w !== "off", k: c.k, way: w })', '{ full: fullKs.includes(c.k), song: true, k: c.k, way: w })'],
    [AG, 'for (const [f, v] of Object.entries(r.worst)) if (!worst[f] || v.d > worst[f].d) worst[f] = v;', 'for (const [f, v] of Object.entries(r.worst)) worst[f] = v;'],
    [AG, 'if (n[w].pathSha === c[w].pathSha) pathsSame++;', 'pathsSame++;'],
    [AG, 'if (n[w].c1Sha800 === c[w].c1Sha800) c1Same++;', 'c1Same++;'],
    [AG, 'return { k: c.k, held: K.WAYS.every((w) => ways[w].ok), ways };', 'return { k: c.k, held: ways.b.ok, ways };'],
    [AG, 'for (const c of page.courtships) for (const w of ["a", "b"]) {', 'for (const c of page.courtships) for (const w of ["b"]) {'],
    [AG, '(await CP.samplesShaOf(x.drives.sL, x.drives.sR)) === x.samples', 'hex64(x.samples)'],
    [AG, 'const s = stats(page.courtships.flatMap((c) => c[way].ms.whole));', 'const s = stats(page.courtships.flatMap((c) => c[way].ms.ear));'],
    [AG, 'p95: nearestRank(a, 0.95), max: maxOf(a)', 'p95: nearestRank(a, 0.9), max: maxOf(a)'],
    [AG, 'median: medianOf(a), p95:', 'median: nearestRank(a, 0.5), p95:'],
    [AG, 'export function d3Row(page, way = X.timedWay)', 'export function d3Row(page, way = "a")'],
    // the reader: the lines
    [AG, 'lines.push(`FILES ${HOLD(fr.held)} (integrity)', 'lines.push(`FILES ${HOLD(true)} (integrity)'],
    [AG, 'if (!fr.held) {', 'if (false) {'],
    [AG, '"FILES MISSED: nothing else is weighed (26.3).",', '"FILES MISSED.",'],
    [AG, '(FILES alone): ${brier.score.toFixed(4)}', '(FILES alone): ${brier.score.toFixed(3)}'],
    [AG, 'lines.push(`(reported) the page file: ${pageBytes === null ? "-" : c0(pageBytes)} bytes`);', 'lines.push(`(reported) the page file: ${pageBytes} bytes`);'],
    [AG, 'p95: d3.p95 }), claim = CP.claimOf(rows)', 'p95: d3.median }), claim = CP.claimOf(rows)'],
    [AG, 'sound: snd.n, soundOf: snd.of,', 'sound: snd.of, soundOf: snd.of,'],
    [AG, 'page: pg.n, pageOf: pg.of,', 'page: pg.of, pageOf: pg.of,'],
    [AG, '[w, pg.courtships.filter((c) => c.ways[w].ok).length]', '[w, pg.courtships.length]'],
    [AG, 'lines.push(`PAGE ${HOLD(rows.PAGE)}:', 'lines.push(`PAGE ${HOLD(rows.SOUND)}:'],
    [AG, '${c.ways[w].why.slice(0, 4).join("; ")}', '${c.ways[w].why.slice(0, 1).join("; ")}'],
    [AG, '(snd.n < snd.of ? ` (missed:', '(false ? ` (missed:'],
    [AG, 'median ${ms3(d3.median)} ms, p95 ${ms3(d3.p95)} ms (bounds', 'median ${ms3(d3.p95)} ms, p95 ${ms3(d3.p95)} ms (bounds'],
    [AG, 'lines.push(`D3-COURT ${HOLD(rows["D3-COURT"])}:', 'lines.push(`D3-COURT ${HOLD(rows.SOUND)}:'],
    [AG, 'rows.PAGE && rows.SOUND && rows["D3-COURT"] ? "all hold"', 'rows.PAGE && rows.SOUND ? "all hold"'],
    [AG, '(claim["ON-PAGE"] === "SUPPORTED" ? 1 : 0) : rows[k] ? 1 : 0}', '(claim["ON-PAGE"] === "SUPPORTED" ? 1 : 0) : 1}'],
    [AG, "for (const w of K.WAYS) {\n        const s = stats(", "for (const w of [\"a\", \"b\"]) {\n        const s = stats("],
    [AG, 'e = w === "off" ? null : stats(page.courtships.flatMap((c) => c[w].ms.ear));', 'e = null;'],
    [AG, '${v.d.toExponential(2)} (${v.where})', '${v.d.toExponential(1)} (${v.where})'],
    [AG, '.sort((a, b) => a[0].localeCompare(b[0]))', '.sort((a, b) => b[0].localeCompare(a[0]))'],
    [AG, '${pg.paths.pathsSame} of ${pg.paths.of}; first 800 ticks', '${pg.paths.c1Same} of ${pg.paths.of}; first 800 ticks'],
    [AG, '${pageBytes === null ? "-" : c0(pageBytes)} bytes; the browser:', '${pageBytes} bytes; the browser:'],
    [AG, 'CP.MODULES.filter((m) => sha256(read(m)) !== (page.modules || {})[m])', 'CP.MODULES.slice(1).filter((m) => sha256(read(m)) !== (page.modules || {})[m])'],
    [AG, 'if (!nf || !pf || rest.length) { console.error(', 'if (!nf) { console.error('],
    [AG, 'nodeSha: sha256(nb), pageBytes: pb.length,', 'nodeSha: sha256(pb), pageBytes: pb.length,'],
    [AG, 'nodeSha: sha256(nb), pageBytes: pb.length,', 'nodeSha: sha256(nb), pageBytes: null,'],
    // the command
    [CMD, '    if (stage !== "13b")   // stage 13b', '    if (stage !== "13c")   // stage 13b'],
    [CMD, 'if (stage === "13b" && lead !== null) return bad(', 'if (stage === "13x" && lead !== null) return bad('],
    [CMD, 'if (stage === "13b" && v["--size"] !== undefined) return bad(', 'if (stage === "13x" && v["--size"] !== undefined) return bad('],
    [CMD, 'if (stage === "13b" && flags.has("--hardware")) return bad(', 'if (stage === "13x" && flags.has("--hardware")) return bad('],
    [CMD, 'gf: canvas(480, 120), ear: canvas(480, 280) };', 'gf: canvas(480, 120), ear: canvas(480, 200) };'],
    [CMD, 'courtships: a.courtships, canvases, onWay:', 'courtships: a.courtships.slice(0, 1), canvases, onWay:'],
    [CMD, 'b: { cells: kit.b.n, edges: kit.b.E, added: kit.added.length } } },', 'b: { cells: kit.b.n, edges: kit.b.E, added: kit.added.length - 1 } } },'],
    [CMD, 'if (!tryout && courtships !== null) throw new Error("flyDay --stage 13b:', 'if (false && courtships !== null) throw new Error("flyDay --stage 13b:'],
    [CMD, 'const cs = courtships || CP.courtshipsOf(tryout),', 'const cs = courtships || CP.courtshipsOf(false),'],
    [CMD, 'const modules = Object.fromEntries(CP.MODULES.map((m) =>', 'const modules = Object.fromEntries(CP.MODULES.slice(1).map((m) =>'],
    [CMD, 'timeoutMs: DAY_PAGE_TIMEOUT_MS, script: PAGE_SCRIPT_13B,', 'timeoutMs: 600000, script: PAGE_SCRIPT_13B,'],
    [CMD, 'script: PAGE_SCRIPT_13B, args: { courtships: cs } });', 'script: PAGE_SCRIPT_13B, args: { courtships: cs.slice(0, 1) } });'],
    [CMD, 'registration: CP.COURT_PAGE.registration, path: "page", tryout, device: null,', 'registration: CP.COURT_PAGE.registration, path: "pages", tryout, device: null,'],
    [CMD, 'section: CP.COURT_PAGE.registration.section, registration: CP.COURT_PAGE.registration,', 'section: 25, registration: CP.COURT_PAGE.registration,'],
    [CMD, 'courtships: got.courtships, pageErrors: rr.pageErrors || [] };', 'courtships: got.courtships, pageErrors: [] };'],
    [CMD, "modules, files: got.files || null,\n        circuits: got.circuits || null, courtships: got.courtships,", "modules, files: got.files || null,\n        circuits: null, courtships: got.courtships,"],
    [CMD, ': o.opts.stage === "13b" ? await runDay13b({ tryout: o.opts.tryout, kit: io.kit || {} })', ': o.opts.stage === "13b" ? await runDay13b({ tryout: false, kit: io.kit || {} })'],
    [CMD, '(stage 13b asks for no device): ${r.reason}`); return 3; }', '(stage 13b asks for no device): ${r.reason}`); return 0; }'],
    [CMD, 'each three ways${r.tryout ? " (TRYOUT: not the registered run)" : ""}', 'each three ways${r.tryout ? "" : ""}'],
    // fly-day.html (its text, pinned by the pure gate's section 12; the page gate's 2m plays it)
    [HTML, '<option value="court">the courtship (stage 13)</option></select>', '<option value="court">the courtship</option></select>'],
    [HTML, '<input id="courtK" type="number" min="0" max="99" value="0">', '<input id="courtK" type="number" min="0" max="9" value="0">'],
    [HTML, '<option value="b" selected>her circuit (b)', '<option value="b">her circuit (b)'],
    [HTML, 'because there is no female one', 'because there is none'],
    [HTML, 'Her Giant Fiber is drawn and not wired', 'Her Giant Fiber is drawn'],
    [HTML, "A courtship is 6000 ticks, 60 s at the fly's time.", 'A courtship is 6000 ticks.'],
    [HTML, 'Listen plays what her antennae heard, left and right.', 'Listen plays what she heard.'],
    [HTML, 'el("courtStrip").textContent = "The courtship (stage 13): " + CP.COURT_PAGE.strip;', 'el("courtStrip").textContent = "The courtship (stage 13): " + CP.COURT_PAGE.gfMark;'],
    [HTML, 'courtships: [{ k, seed, lifSeed: KC.courtSeedOf(seed), full: false }], ways: [way]', 'courtships: [{ k, seed, lifSeed: KC.courtSeedOf(seed), full: false }], ways: ["b"]'],
    [HTML, 'stop: () => stopped, keepAudio: true });', 'stop: () => stopped, keepAudio: false });'],
    [HTML, 'if (!courtKit) { stats.textContent = "fetching and checking her three circuit files..."; courtKit = await CP.courtKitOf(); }', 'stats.textContent = "fetching and checking her three circuit files..."; courtKit = await CP.courtKitOf();'],
    [HTML, 'if (busy || el("act").value === "court") return; lock(true);', 'if (busy) return; lock(true);'],
    [HTML, 'el("measure").style.display = court ? "none" : "";', 'el("measure").style.display = "";'],
    [HTML, 'const k = Math.max(0, Math.min(99, Math.round(', 'const k = Math.max(0, Math.min(98, Math.round('],
    [HTML, 'way = el("courtWay").value, seed = S4.DAY_CHASE.lives[k];', 'way = el("courtWay").value, seed = S4.DAY_CHASE.lives[k + 1];'],
    [HTML, 'courtSings = court && el("courtWay").value !== "off";', 'courtSings = court;'],
    [HTML, 'el("courtWay").onchange = showAct;', 'el("courtWay").onchange = null;'],
];
export const PAGE_MUTANTS = [
    // fly-day.html in Chromium (2m): its parts, its words, its pictures, its sound
    [HTML, 'for (const id of ["courtControls", "courtText", "courtStrip"]) el(id).style.display', 'for (const id of ["courtControls", "courtText"]) el(id).style.display'],
    [HTML, 'for (const id of ["h-ear", "ear", "listen"]) if (courtSings)', 'for (const id of ["h-ear", "ear"]) if (courtSings)'],
    [HTML, 'courtSings = court && el("courtWay").value !== "off";', 'courtSings = court;'],
    [HTML, 'el("measure").style.display = court ? "none" : "";', 'el("measure").style.display = "";'],
    [HTML, 'el("h-ear").textContent = court ? "Her ear (stage 13)', 'el("h-ear").textContent = false ? "Her ear (stage 13)'],
    [HTML, 'el("courtWay").onchange = showAct;', 'el("courtWay").onchange = null;'],
    [HTML, 'courtKit = await CP.courtKitOf(); }', 'courtKit = await CP.courtKitOf({ root: "/x/" }); }'],
    [HTML, 'canvases: { world: el("world"), eye: el("eye"), gf: el("gf"), ear: el("ear") },', 'canvases: { world: el("world"), eye: el("eye"), ear: el("ear") },'],
    [HTML, 'every: pace ? 1 : CP.COURT_PAGE.every, pace,', 'every: pace ? 1 : 6000, pace,'],
    [HTML, 'stop: () => stopped, keepAudio: true });', 'stop: () => stopped, keepAudio: false });'],
    [HTML, "if (x.audio) { sound = x.audio; el(\"listen\").disabled = false; }\n  stats.textContent = CP.courtWords", "if (x.audio) { sound = x.audio; }\n  stats.textContent = CP.courtWords"],
    [HTML, 'stats.textContent = CP.courtWords(rec, way) +', 'stats.textContent = CP.courtWords(rec, "off") +'],
    [HTML, 'const k = Math.max(0, Math.min(99, Math.round(', 'const k = Math.max(51, Math.min(99, Math.round('],
    [HTML, 'way = el("courtWay").value, seed = S4.DAY_CHASE.lives[k];', 'way = el("courtWay").value, seed = S4.DAY_CHASE.lives[k + 1];'],
    [HTML, 'lifSeed: KC.courtSeedOf(seed), full: false }]', 'lifSeed: KC.courtSeedOf(seed) + 1, full: false }]'],
    [HTML, 'ways: [way], canvases:', 'ways: ["b"], canvases:'],
    [HTML, 'el("courtStrip").textContent = "The courtship (stage 13): " + CP.COURT_PAGE.strip;', 'el("courtStrip").textContent = "The courtship (stage 13): " + CP.COURT_PAGE.gfMark;'],
    [HTML, 'if (el("act").value === "court") { try { await playCourt(); }', 'if (el("act").value === "courtx") { try { await playCourt(); }'],
    // the page module as the page runs it (2m's pictures; 1n's try-out against the 13a runner's own functions, in node)
    [CPM, 'if (g.top) drawCourtTop(g.top,', 'if (false) drawCourtTop(g.top,'],
    [CPM, 'if (g.circuit) D.drawCircuit(g.circuit,', 'if (false) D.drawCircuit(g.circuit,'],
    [CPM, 'if (g.step) drawHerStep(g.step,', 'if (false) drawHerStep(g.step,'],
    [CPM, 'panel = way !== "off" && canvases.ear ? courtPanelOf(', 'panel = false && canvases.ear ? courtPanelOf('],
    [CPM, 'panel = way !== "off" && canvases.ear ? courtPanelOf(', 'panel = canvases.ear ? courtPanelOf('],
    [CPM, 'way.samples = await SS.sha256Of(court.ear.audioBytes());', 'way.samples = await SS.sha256Of([new Uint8Array(4)]);'],
    [CPM, 'sR: Array.from(court.ear.sR.subarray(0, n)) };', 'sR: Array.from(court.ear.sL.subarray(0, n)) };'],
    [CPM, 'x = this.ear.tick(k.sings ? k.r : Infinity, k.eh);', 'x = this.ear.tick(k.r, k.eh);'],
    [CPM, 'if (relay > 0) { this.heard++; this.relayTicks.push(k.t); }', 'if (relay > 1) { this.heard++; this.relayTicks.push(k.t); }'],
    [CPM, 'const v = K.stepOf(this.heard), k = this.life.advance(this.S, v);', 'const v = K.stepOf(this.heard + 1), k = this.life.advance(this.S, v);'],
    [CPM, 'countsFrom: w === "b" ? kit.a.n : null,', 'countsFrom: w === "b" ? kit.a.n + 1 : null,'],
    // the command's page script and record (1n: the try-out's courtships, fewer of them, never others)
    [CMD, 'courtships: a.courtships, canvases, onWay:', 'courtships: a.courtships.slice(0, 1), canvases, onWay:'],
    [CMD, 'r: { courtships: r.courtships, files: kit.files, circuits:', 'r: { courtships: r.courtships, files: null, circuits:'],
    [CMD, "browser: { userAgent: navigator.userAgent, cores: navigator.hardwareConcurrency, gpu: !!navigator.gpu } };\n}`;\n/** Stage 13b on the page", "browser: null };\n}`;\n/** Stage 13b on the page"],
    [CMD, 'b: { cells: kit.b.n, edges: kit.b.E, added: kit.added.length } } },', 'b: { cells: kit.b.n, edges: kit.b.E, added: kit.added.length - 1 } } },'],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const pi = process.argv.indexOf("--part"), part = pi >= 0 ? String(process.argv[pi + 1]).split("/").map(Number) : null;
if (part && !(part.length === 2 && part.every(Number.isInteger) && part[0] >= 1 && part[0] <= part[1])) { console.error("usage: --part i/k, 1 <= i <= k"); process.exit(2); }
const lists = process.argv.includes("--page") ? ["page"] : process.argv.includes("--pure") ? ["pure"] : ["pure", "page"];
const lastLine = (r) => ((r.stdout || "").trim().split("\n").filter((l) => /checks pass|FAIL/.test(l)).slice(-1)[0] || "").trim().slice(0, 160);
const runOf = (which) => () => spawnSync(process.execPath, which === "pure" ? [GATE] : [PAGE, "--13b-only"], { cwd: ENG, encoding: "utf8", timeout: which === "pure" ? 600000 : 1800000 });
let green = 0, missing = 0, ran = 0, skipped = 0, stalled = 0;
const pageWhy = lists.includes("page") && !dry ? (await import("./ship/webgpuHarness.mjs")).webgpuSkipReason() : null;
for (const which of lists) {
    const list = which === "pure" ? MUTANTS : PAGE_MUTANTS, run = runOf(which), tag = which === "pure" ? "M" : "P";
    if (!dry && !(which === "page" && pageWhy)) {
        const g0 = run();
        if (g0.status !== 0) { console.log(`  THE ${which.toUpperCase()} GATE IS RED UNMUTATED (${g0.status === null ? g0.signal || "no status" : "exit " + g0.status}): no mutant is counted   ${lastLine(g0)}`); process.exit(1); }
        console.log(`  the ${which} gate unmutated: green   ${lastLine(g0)}`);
    }
    list.forEach(([rel, from, to], i) => {
        const id = `${which === "pure" ? "" : "P"}${i + 1}`;
        if (only && !only.has(id)) return;
        if (part && i % part[1] !== part[0] - 1) return;
        ran++;
        const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
        if (count !== 1) { missing++; console.log(`  ${tag}${i + 1}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
        if (dry) return;
        if (which === "page" && pageWhy) { skipped++; console.log(`  ${tag}${i + 1}  SKIPPED (no browser page here: ${pageWhy})`); return; }
        fs.writeFileSync(f, orig.replace(from, () => to));
        try {
            // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep, so a slow gate is never taken for a caught mutant
            const r = run(), stall = r.status === null, red = !stall && r.status !== 0;
            if (stall) stalled++; else if (!red) green++;
            console.log(`  ${tag}${i + 1}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || lastLine(r)).slice(0, 160)}`);
        } finally { fs.writeFileSync(f, orig); }
    });
}
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gates were not run)`
    : `\n${ran - green - missing - skipped - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed), ${skipped} skipped (no browser)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
