// WebGLEngine/tools/flyDayStage13aAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCourt-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 25
// (committed at 138b2592b, before this file existed).
//
//   node tools/flyDayStage13aAgg.mjs <node json>
//
// THE ONE READER OF STAGE 13a (25.3): tools/flyDayCourtRun.mjs --registered's file, read once. It also reads the three circuit files at their fixed paths (vendor/male-cns/ear-circuit.json,
// gf-two-step.json, jo-outputs.json).
//   * NET (integrity), counted again here from the three files' text with this file's own code: each file's sha256 (25.2's, and the run's), 25.1's counts ((a) 865 cells and 10,483 edges, (b) 1,182
//     and 17,532, 317 added), and every edge's signed count by 22.2's rule (negative when the source is predicted gaba or glutamate) against the two networks the run recorded, edge by edge.
//   * CHASE-SAME (integrity): on all 100, the courtship without the song's first 800 ticks' C1 fields have the sha256 of stage 4a's chase on the same life, computed again here
//     (flyDayChase.runChase, fly:medial at 3 ticks), and her step was 0.02 cm on every tick. On courtships 0 and 1 also every tick of the C1 fields against 4a's, by Object.is.
//   * FOLLOW, HEARD, SLOWS, STAYS, SINGS, GF-12A, TWO-LESS, SAME-PATH, SAD109, PC1-QUIET: brain/flyDayCourt.rowsOf on the courtships. SAME-PATH's facts: the relay's tick lists of (a) and (b) (count
//     and sha256) equal. SAD109's: the spikes of circuit (b)'s cells of type SAD109.
//   * THE CLAIMS (25.3): NET or CHASE-SAME missed: neither is weighed. COURTED is SUPPORTED iff FOLLOW, HEARD and SLOWS hold; UNDISTURBED iff STAYS holds.
//   * THE BRIER SCORE (25.3): the twelve rows and COURTED (13 terms); NET and CHASE-SAME alone if an integrity row missed.
//   * REPORTED (25.3, not rows): for each circuit the GFs' spikes a courtship and their first spikes (tick, distance, bearing), the relay's spikes and ticks, H at the end, her mean step and his
//     in-front share in each 10 s, the ticks sung, the least distance; on (b) the added cells that spiked and the 20 most active types; without the song his in-front share; courtships 0 and 1 by
//     the 10 s window (the record keeps them tick by tick).
// It refuses a try-out file, a file of another stage, and a file that is not whole: then nothing is weighed.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as K from "../brain/flyDayCourt.mjs";
import * as SG from "../brain/flyDaySong.mjs";
import * as C from "../brain/flyDayChase.mjs";
import { MODULES } from "./flyDayCourtRun.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const X = K.COURT, J = (x) => JSON.stringify(x), int = Number.isInteger, fin = (x) => typeof x === "number" && Number.isFinite(x), hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h));
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const SIDE3 = K.SIDE_KEYS, TICKS = X.ticks, WINDOWS = Math.ceil(X.ticks / X.windowTicks), SCORED = X.ticks - X.scoredFrom, LATE = X.ticks - X.lateFrom;
const HOLD = (b) => (b ? "HOLDS" : "MISSES"), f2 = (x) => (x === null || x === undefined ? "-" : x.toFixed(2)), f3 = (x) => (x === null || x === undefined ? "-" : x.toFixed(3));
const f4 = (x) => (x === null || x === undefined ? "-" : x.toFixed(4)), f5 = (x) => (x === null || x === undefined ? "-" : x.toFixed(5)), deg = (e) => (e * 180 / Math.PI).toFixed(1);
/** What a reader wants (25.2): the three files' sha256s, 25.1's counts, and the courtships' lives and LIF seeds (the gate gives its made-up ones). */
export const WANT = Object.freeze({ shas: Object.freeze({ a: X.circuits.a.sha256, twoStep: X.circuits.twoStep.sha256, joOut: X.circuits.joOut.sha256 }), counts: X.counts,
    lives: Object.freeze(C.DAY_CHASE.lives.slice(0, X.courtships)), lifSeeds: Object.freeze(C.DAY_CHASE.lives.slice(0, X.courtships).map(K.courtSeedOf)) });

// ---- the file's checks -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const okGroups = (g) => !!g && SG.SONG.recorded.every((k) => !!g[k] && SIDE3.every((s) => int(g[k][s]) && g[k][s] >= 0));
const okFirst = (fi, g) => !!fi && SG.SONG.recorded.every((k) => !!fi[k] && SIDE3.every((s) => (g[k][s] === 0 ? fi[k][s] === null
    : !!fi[k][s] && int(fi[k][s].tick) && fi[k][s].tick >= 0 && fi[k][s].tick < TICKS && int(fi[k][s].step) && Math.floor(fi[k][s].step / SG.SONG.stepsPerTick) === fi[k][s].tick
      && fin(fi[k][s].r) && fin(fi[k][s].eh) && typeof fi[k][s].sings === "boolean")));
const SCORE_KEYS = Object.freeze(["inFront", "scored", "share", "sumAbsE", "first", "never", "stood", "least", "sung", "sungScored"]);
/** One way's record, whole: { ok, why }. `way`: "off", "a" or "b"; `nAdded`: circuit (b)'s added cells. */
export function wayOk(w, way, full, nAdded) {
    const why = [], song = way !== "off";
    if (!w || w.ticks !== TICKS) return { ok: false, why: [`not ${TICKS} ticks`] };
    const s = w.scores || {};
    if (!SCORE_KEYS.every((k) => k in s) || s.scored !== SCORED || !int(s.inFront) || s.inFront < 0 || s.inFront > SCORED || !int(s.sungScored) || s.sungScored > SCORED || !int(s.sung) || s.sung > TICKS
        || !int(s.stood) || !fin(s.least) || !fin(s.sumAbsE) || !int(s.first)) why.push("the scores");
    if (!Array.isArray(w.windows) || w.windows.length !== WINDOWS || w.windows.some((x) => !x || x.ticks !== X.windowTicks || !int(x.inFront) || !int(x.sung) || !fin(x.stepSum))) why.push("the 10 s windows");
    const h = w.her || {};
    if (!fin(h.stepSum) || !fin(h.lateSum) || h.late !== LATE || !int(h.stepsOff) || !int(h.heard) || h.heard < 0 || h.heard > TICKS || h.H !== h.heard / X.hWindow) why.push("her steps");
    if (!w.relay || !int(w.relay.ticks) || w.relay.ticks !== h.heard || !hex64(w.relay.sha256)) why.push("the relay's ticks");
    if (song ? !(okGroups(w.groups) && okFirst(w.first, w.groups)) : !(w.groups === null && w.first === null && h.heard === 0)) why.push(song ? "the groups' spikes" : "a model's facts without the song");
    if (way === "b" ? !(Array.isArray(w.counts) && w.counts.length === nAdded && w.counts.every((x) => int(x) && x >= 0)) : w.counts !== null) why.push("the added cells' spikes");
    if (!hex64(w.c1Sha800) || !hex64(w.pathSha)) why.push("the path's sha256s");
    if (way === "off" && !hex64(w.chase4aSha800)) why.push("stage 4a's sha256");
    const fields = [...K.COURT_FIELDS, ...(song ? K.EAR_FIELDS : [])];
    if (full ? !(w.trace && fields.every((f) => Array.isArray(w.trace[f]) && w.trace[f].length === TICKS)) : w.trace !== undefined) why.push(full ? "the ticks of a courtship kept in full" : "ticks of a courtship not kept in full");
    return { ok: why.length === 0, why };
}
const okNet = (n) => !!n && int(n.n) && int(n.E) && Array.isArray(n.ids) && n.ids.length === n.n && ["pre", "post", "cnt"].every((f) => Array.isArray(n[f]) && n[f].length === n.E);
/** The file is the registered run, whole: { ok, bad }. `want`: WANT (the gate's made-up one). */
export function recordIntegrity(rec, want = WANT) {
    const bad = [], R = rec || {};
    if (R.round !== "fly-day-stage13a" || R.section !== X.registration.section || R.path !== "node") bad.push("not stage 13a's node run (fly-day-stage13a, section 25, node)");
    if (R.tryout !== false) bad.push("a TRYOUT file: not the registered experiment");
    if (!R.registration || R.registration.registeredAt !== X.registration.registeredAt) bad.push("the file's registration is not section 25's");
    if (!R.modules || MODULES.some((m) => !hex64(R.modules[m]))) bad.push("the file does not record its modules' sha256s");
    const cs = R.circuits || {};
    if (!["a", "twoStep", "joOut"].every((k) => !!cs[k] && cs[k].path === X.circuits[k].file && hex64(cs[k].sha256))) bad.push("the file does not record the three circuit files and their sha256s");
    if (!R.nets || !okNet(R.nets.a) || !okNet(R.nets.b)) bad.push("the file does not record the two networks whole");
    if (!Array.isArray(R.added) || !R.added.every(int)) bad.push("the file does not record circuit (b)'s added bodies");
    const nAdded = Array.isArray(R.added) ? R.added.length : -1, cts = Array.isArray(R.courtships) ? R.courtships : [];
    const courtOk = (c, k) => !!c && c.kind === "court" && c.k === k && c.seed === want.lives[k] && c.lifSeed === want.lifSeeds[k] && c.full === X.full.includes(k)
        && K.WAYS.every((w) => wayOk(c[w], w, c.full, nAdded).ok);
    if (cts.length !== X.courtships || cts.some((c, k) => !courtOk(c, k))) {
        const first = cts.findIndex((c, k) => !courtOk(c, k)), c = cts[first];
        const why = c ? K.WAYS.map((w) => [w, wayOk(c[w], w, c.full, nAdded).why]).filter(([, y]) => y.length).map(([w, y]) => `${w}: ${y.join(", ")}`).join("; ") : "";
        bad.push(`the courtships are not 0 to 99 in order, each its life and seed, three ways, 0 and 1 in full (${cts.length} courtships${first >= 0 ? `; the first wrong is ${first}${why ? `: ${why}` : ""}` : ""})`);
    }
    return { ok: bad.length === 0, bad };
}
export const modulesChanged = (rec, read = (rel) => fs.readFileSync(path.join(ENG, rel))) => MODULES.filter((m) => sha256(read(m)) !== (rec.modules || {})[m]);

// ---- NET, counted again ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The two networks by 25.2's rule, with this file's own code (not flyDayCourt.circuitBOf or flyDaySong.modelOf): { a, b, added }, each net { n, E, ids, pre, post, cnt }. */
export function netsOf(ear, two, jo) {
    const neg = (nt) => nt === "gaba" || nt === "glutamate";
    const idsA = ear.neurons.map((c) => c.bodyId), inA = new Set(idsA), joIds = new Set(jo.cells.map((c) => c.bodyId)), heard = new Set();
    for (const e of jo.edges) if (joIds.has(e[0])) heard.add(e[1]);
    const added = two.inputs.filter((x) => heard.has(x.bodyId) && !inA.has(x.bodyId)).map((x) => x.bodyId).sort((p, q) => p - q), A = new Set(added);
    const ntOf = new Map([...ear.neurons.map((c) => [c.bodyId, c.nt]), ...two.inputs.filter((x) => A.has(x.bodyId)).map((x) => [x.bodyId, x.nt])]);
    const netOf = (ids, edges) => {
        const at = new Map(ids.map((id, i) => [id, i])), pre = [], post = [], cnt = [];
        for (const [p, q, w] of edges) { pre.push(at.has(p) ? at.get(p) : -1); post.push(at.has(q) ? at.get(q) : -1); cnt.push((neg(ntOf.get(p)) ? -1 : 1) * w); }
        return { n: ids.length, E: edges.length, ids, pre, post, cnt };
    };
    const edgesB = [...ear.edges, ...jo.edges.filter((e) => A.has(e[1])), ...two.rows.filter((r) => A.has(r[0]))];
    return { a: netOf(idsA, ear.edges), b: netOf([...idsA, ...added], edgesB), added };
}
/** NET (integrity): { held, miss, shas, a, b, added, negatives }. `texts`: the three files' text { a, twoStep, joOut }; `want`: WANT (the gate's made-up one). */
export function netRow(rec, texts, want = WANT) {
    const miss = [], R = rec || {}, shas = Object.fromEntries(["a", "twoStep", "joOut"].map((k) => [k, sha256(texts[k])]));
    for (const k of ["a", "twoStep", "joOut"]) {
        if (shas[k] !== want.shas[k]) miss.push(`${k}'s file has sha256 ${shas[k]}, not 25.2's`);
        if (!R.circuits || !R.circuits[k] || R.circuits[k].sha256 !== shas[k]) miss.push(`the run's ${k} file is not this one`);
    }
    let N = null;
    try { N = netsOf(JSON.parse(texts.a), JSON.parse(texts.twoStep), JSON.parse(texts.joOut)); } catch (e) { miss.push(`the files do not parse as 25.2's circuits (${e.message})`); }
    const same = (x, y) => !!x && !!y && x.n === y.n && x.E === y.E && J(x.ids) === J(y.ids) && J(x.pre) === J(y.pre) && J(x.post) === J(y.post) && J(x.cnt) === J(y.cnt);
    if (N) {
        if (N.a.n !== want.counts.a.cells || N.a.E !== want.counts.a.edges) miss.push(`(a) has ${N.a.n} cells and ${N.a.E} edges, not ${want.counts.a.cells} and ${want.counts.a.edges}`);
        if (N.b.n !== want.counts.b.cells || N.b.E !== want.counts.b.edges) miss.push(`(b) has ${N.b.n} cells and ${N.b.E} edges, not ${want.counts.b.cells} and ${want.counts.b.edges}`);
        if (N.added.length !== want.counts.added) miss.push(`(b) adds ${N.added.length} cells, not ${want.counts.added}`);
        if ([...N.a.pre, ...N.a.post, ...N.b.pre, ...N.b.post].some((i) => i < 0)) miss.push("an edge names a body not in its network");
        if (!R.nets || !same(N.a, R.nets.a)) miss.push("the run's network (a) is not (a) edge for edge");
        if (!R.nets || !same(N.b, R.nets.b)) miss.push("the run's network (b) is not (b) edge for edge");
        if (J(R.added) !== J(N.added)) miss.push("the run's added bodies are not (b)'s");
    }
    const negatives = N ? { a: N.a.cnt.filter((x) => x < 0).length, b: N.b.cnt.filter((x) => x < 0).length } : null;
    return { held: miss.length === 0, miss, shas, a: N ? { cells: N.a.n, edges: N.a.E } : null, b: N ? { cells: N.b.n, edges: N.b.E } : null, added: N ? N.added.length : null, negatives };
}

// ---- CHASE-SAME ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const c1ShaOf = (cols) => sha256(J(Object.fromEntries(C.TRACE_FIELDS.map((f) => [f, cols[f].slice(0, X.chaseTicks)]))));
/** CHASE-SAME (integrity): { held, miss, same }. Stage 4a's chase computed again here, on each life, with the run's read-out and delay. */
export function chaseSameRow(rec, S = C.wiringOf(X.wiring).S) {
    const miss = [], cts = (rec && rec.courtships) || [];
    let same = 0;
    for (const c of cts) {
        const tr = C.runChase(c.seed, S, { delay: X.delay, trace: true }).trace, want = sha256(J(C.columnsOf(tr))), off = c.off || {}, why = [];
        if (off.c1Sha800 !== want) why.push("its first 800 ticks are not stage 4a's chase");
        if (off.chase4aSha800 !== want) why.push("the run's sha256 of stage 4a's chase is not this reader's");
        if (!off.her || off.her.stepsOff !== 0) why.push("her step was not 0.02 cm on every tick");
        if (off.trace) {
            const tt = off.trace;
            if (!tr.every((k, t) => C.TRACE_FIELDS.every((f) => Object.is(k[f], tt[f][t])))) why.push("a tick of its C1 fields is not stage 4a's");
            if (!tt.v.every((v) => v === C.DAY_CHASE.passerStepCm)) why.push("a tick's step is not 0.02 cm");
        }
        if (why.length) miss.push(`courtship ${c.k}: ${why.join("; ")}`); else same++;
    }
    return { held: cts.length === X.courtships && same === cts.length, miss, same };
}

// ---- the courtships' facts for the rows ----------------------------------------------------------------------------------------------------------------------------------------------------------
/** The added cells of a type, as positions in the run's added list (circuit (b)'s added bodies). */
export const addedOfType = (added, two, type) => { const t = new Map(two.inputs.map((x) => [x.bodyId, x.type])); return added.map((b, i) => [b, i]).filter(([b]) => t.get(b) === type).map(([, i]) => i); };
/** Each courtship's facts for rowsOf: { a, b (with sad109), samePath }, and the paths' consistency (equal relay ticks with unequal paths: a broken run). */
export function factsOf(rec, two) {
    const idx = addedOfType(rec.added, two, X.sad109), broken = [];
    const courtships = rec.courtships.map((c) => {
        const samePath = c.a.relay.ticks === c.b.relay.ticks && c.a.relay.sha256 === c.b.relay.sha256;
        if (samePath && c.a.pathSha !== c.b.pathSha) broken.push(c.k);
        return { k: c.k, a: c.a, b: { ...c.b, sad109: idx.reduce((s, i) => s + c.b.counts[i], 0) }, samePath };
    });
    return { courtships, sad109Cells: idx.length, broken };
}

// ---- the read ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const quant = (xs) => { const s = [...xs].sort((p, q) => p - q), n = s.length; if (!n) return null; const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; return { lo: s[0], med, hi: s[n - 1], n }; };
const rng = (q, f = (x) => String(x)) => (q ? `${f(q.lo)} to ${f(q.hi)} (median ${f(q.med)}, over ${q.n})` : "none");
const spk = (g) => g.L + g.R + g.none;
/** The whole read: { ok, lines, rows, claims, brier, net, chaseSame, counts }. `texts`: the three files' text; `want`: WANT (the gate's made-up one). */
export function readOf(rec, texts, want = WANT) {
    const lines = [], put = (s) => lines.push(s), I = recordIntegrity(rec, want);
    put(`[flyDayStage13aAgg] stage 13a's courtships (FLY_DAY_DEMO_WIP.md section 25, registered at ${X.registration.registeredAt})`);
    if (!I.ok) { for (const b of I.bad) put(`  REFUSED: ${b}`); put("  Nothing is weighed."); return { ok: false, lines, refused: I.bad }; }
    const net = netRow(rec, texts, want), cs = chaseSameRow(rec), two = JSON.parse(texts.twoStep), F = factsOf(rec, two);
    if (F.broken.length) { put(`  REFUSED: courtships ${F.broken.join(", ")} have the same relay ticks on (a) and (b) but not the same path: the run is broken`); put("  Nothing is weighed."); return { ok: false, lines, refused: ["paths"] }; }
    const { rows, counts } = K.rowsOf({ net: net.held, chaseSame: cs.held, courtships: F.courtships }), claims = K.claimsOf(rows), brier = K.brierOf(rows, claims);
    put(`  NET (integrity): ${HOLD(rows.NET)}. (a) ${net.a ? `${net.a.cells} cells, ${net.a.edges} edges` : "-"}; (b) ${net.b ? `${net.b.cells} cells, ${net.b.edges} edges` : "-"}; ${net.added ?? "-"} added; negative edges ${net.negatives ? `${net.negatives.a} and ${net.negatives.b}` : "-"}`);
    for (const m of net.miss) put(`    ${m}`);
    put(`  CHASE-SAME (integrity): ${HOLD(rows["CHASE-SAME"])}. ${cs.same} of ${rec.courtships.length} courtships without the song are stage 4a's chase over 800 ticks, with her step 0.02 cm throughout`);
    for (const m of cs.miss.slice(0, 10)) put(`    ${m}`);
    put(`  FOLLOW: ${HOLD(rows.FOLLOW)}. On (b) he was in front on ${counts.inFront} of ${counts.scored} scored ticks: ${f4(counts.follow)} (bound ${X.bounds.follow})`);
    put(`  HEARD: ${HOLD(rows.HEARD)}. On (b) her relay spiked on ${counts.heard} of ${counts.courtships} courtships (bound ${X.bounds.heard})`);
    put(`  SLOWS: ${HOLD(rows.SLOWS)}. On (b) her mean step over ticks ${X.lateFrom} to ${X.ticks - 1}: ${counts.slows === null ? "-" : counts.slows.toFixed(6)} cm (bound ${X.bounds.slows})`);
    put(`  STAYS: ${HOLD(rows.STAYS)}. On (b) neither GF spiked on ${counts.stays} of ${counts.courtships} (bound ${X.bounds.stays})`);
    put(`  SINGS: ${HOLD(rows.SINGS)}. On (b) he sang on ${counts.sung} of ${counts.scored} scored ticks: ${f4(counts.sings)} (bound ${X.bounds.sings})`);
    put(`  GF-12A: ${HOLD(rows["GF-12A"])}. On (a) a GF spiked on ${counts.gf12a} of ${counts.courtships} (bound ${X.bounds.gf12a})`);
    put(`  TWO-LESS: ${HOLD(rows["TWO-LESS"])}. The GFs' spikes, summed: (b) ${counts.gfB}, (a) ${counts.gfA}`);
    put(`  SAME-PATH: ${HOLD(rows["SAME-PATH"])}. The relay spiked on the same ticks on (a) and (b) on ${counts.samePath} of ${counts.courtships}`);
    put(`  SAD109: ${HOLD(rows.SAD109)}. On (b) SAD109 (${F.sad109Cells} cell${F.sad109Cells === 1 ? "" : "s"}) spiked on ${counts.sad109} of ${counts.courtships} (bound ${X.bounds.sad109})`);
    put(`  PC1-QUIET: ${HOLD(rows["PC1-QUIET"])}. On (b) no pC1 cell spiked on ${counts.pc1Quiet} of ${counts.courtships} (bound ${X.bounds.pc1Quiet})`);
    put(`  THE CLAIMS: COURTED ${claims.COURTED}; UNDISTURBED ${claims.UNDISTURBED}`);
    put(`  THE BRIER SCORE: ${brier.score.toFixed(4)} over ${brier.terms} terms (${Object.entries(brier.each).map(([k, v]) => `${k} ${v.toFixed(4)}`).join(", ")})`);
    // ---- reported
    put("  REPORTED (not rows):");
    const way = (w) => rec.courtships.map((c) => c[w]);
    for (const w of ["a", "b"]) {
        const ws = way(w), gf = ws.map((x) => spk(x.groups.gf)), gfL = ws.map((x) => x.groups.gf.L), gfR = ws.map((x) => x.groups.gf.R);
        const firsts = ws.map((x) => [x.first.gf.L, x.first.gf.R].filter(Boolean).sort((p, q) => p.step - q.step)[0]).filter(Boolean);
        put(`  circuit (${w}):`);
        put(`    the GFs' spikes a courtship: ${rng(quant(gf))}; left ${rng(quant(gfL))}; right ${rng(quant(gfR))}`);
        put(`    their first spike, on ${firsts.length} courtships: tick ${rng(quant(firsts.map((f) => f.tick)))}; distance ${rng(quant(firsts.map((f) => f.r)), f3)} cm; her bearing of him ${rng(quant(firsts.map((f) => f.eh * 180 / Math.PI)), (x) => x.toFixed(1))} deg; while he sang on ${firsts.filter((f) => f.sings).length}`);
        put(`    the relay's spikes a courtship: ${rng(quant(ws.map((x) => spk(x.groups.relay))))} (left ${rng(quant(ws.map((x) => x.groups.relay.L)))}; right ${rng(quant(ws.map((x) => x.groups.relay.R)))}); its ticks ${rng(quant(ws.map((x) => x.relay.ticks)))}`);
        put(`    H at the end: ${rng(quant(ws.map((x) => x.her.H)), f4)}`);
        for (const g of ["a1", "vpn1", "pc1", "dna02"]) put(`    ${g}: spiked on ${ws.filter((x) => spk(x.groups[g]) > 0).length} courtships; ${ws.reduce((s, x) => s + spk(x.groups[g]), 0)} spikes in all`);
        put(`    her mean step in each 10 s, pooled (cm): ${Array.from({ length: WINDOWS }, (_, i) => f5(ws.reduce((s, x) => s + x.windows[i].stepSum, 0) / ws.reduce((s, x) => s + x.windows[i].ticks, 0))).join(", ")}`);
        put(`    his in-front share in each 10 s, pooled: ${Array.from({ length: WINDOWS }, (_, i) => f3(ws.reduce((s, x) => s + x.windows[i].inFront, 0) / ws.reduce((s, x) => s + x.windows[i].ticks, 0))).join(", ")}`);
        put(`    the ticks sung in each 10 s, pooled share: ${Array.from({ length: WINDOWS }, (_, i) => f3(ws.reduce((s, x) => s + x.windows[i].sung, 0) / ws.reduce((s, x) => s + x.windows[i].ticks, 0))).join(", ")}`);
        put(`    the least distance over the scored ticks: ${rng(quant(ws.map((x) => x.scores.least)), f3)} cm; ticks standing ${rng(quant(ws.map((x) => x.scores.stood)))}`);
    }
    const bw = way("b"), types = new Map(two.inputs.map((x) => [x.bodyId, x.type])), byType = new Map(), cellsBy = new Map();
    rec.added.forEach((b, i) => { const t = types.get(b), s = bw.reduce((q, x) => q + x.counts[i], 0); byType.set(t, (byType.get(t) || 0) + s); cellsBy.set(t, (cellsBy.get(t) || 0) + 1); });
    const anyAdded = rec.added.filter((b, i) => bw.some((x) => x.counts[i] > 0)).length;
    put(`  on (b): ${anyAdded} of the ${rec.added.length} added cells spiked on some courtship; added cells that spiked, a courtship: ${rng(quant(bw.map((x) => x.counts.filter((c) => c > 0).length)))}`);
    put(`    the 20 most active added types (spikes over the 100; cells): ${[...byType.entries()].sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1)).slice(0, 20).map(([t, s]) => `${t} ${s}; ${cellsBy.get(t)}`).join(" | ")}`);
    const ow = way("off");
    put(`  without the song: his in-front share ${f4(ow.reduce((s, x) => s + x.scores.inFront, 0) / ow.reduce((s, x) => s + x.scores.scored, 0))}; in each 10 s: ${Array.from({ length: WINDOWS }, (_, i) => f3(ow.reduce((s, x) => s + x.windows[i].inFront, 0) / ow.reduce((s, x) => s + x.windows[i].ticks, 0))).join(", ")}; he sang (would have) on ${f4(ow.reduce((s, x) => s + x.scores.sungScored, 0) / ow.reduce((s, x) => s + x.scores.scored, 0))} of the scored ticks`);
    for (const c of rec.courtships.filter((x) => x.full)) for (const w of K.WAYS) {
        const x = c[w];
        put(`  courtship ${c.k}, ${w === "off" ? "without the song" : `circuit (${w})`}, by the 10 s window: in front ${x.windows.map((v) => v.inFront).join(", ")}; sung ${x.windows.map((v) => v.sung).join(", ")}; her mean step ${x.windows.map((v) => f5(v.stepSum / v.ticks)).join(", ")}${w === "off" ? "" : `; GF spikes ${spk(x.groups.gf)}; relay ticks ${x.relay.ticks}`}`);
    }
    return { ok: true, lines, rows, claims, brier, net, chaseSame: cs, counts };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a.length !== 1) { console.error("usage: node tools/flyDayStage13aAgg.mjs <node json>"); process.exit(2); }
    const t0 = Date.now(), rec = JSON.parse(fs.readFileSync(a[0], "utf8"));
    const texts = Object.fromEntries(["a", "twoStep", "joOut"].map((k) => [k, fs.readFileSync(path.join(ENG, X.circuits[k].file), "utf8")]));
    const changed = rec && rec.modules ? modulesChanged(rec) : MODULES;
    const R = readOf(rec, texts);
    for (const l of R.lines) console.log(l);
    console.log(`  modules whose file differs from the run's sha256: ${changed.length ? changed.join(", ") : "none"}`);
    console.log(`  read in ${Date.now() - t0} ms`);
    process.exit(R.ok ? 0 : 1);
}
