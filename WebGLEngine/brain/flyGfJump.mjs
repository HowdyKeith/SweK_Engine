// WebGLEngine/brain/flyGfJump.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGfJump-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 29
// (committed at 4000c34c7, before this file existed).
//
// STAGE 16: THE JUMP'S MOTOR END. Does the Giant Fiber (GF) reach TTMn, the jump muscle's motor neuron, directly, and DLMn, the wing downstroke muscles', through PSI? Every earlier section read the
// GFs' inputs; this one reads their output rows. Node only; pure: it reads no file.
//   JUMP                         section 29's fixed choices: the GFs and their sides, the three groups' keys and match rules, the bounds, the forecasts, the tables (12a's) and the files
//   normType, groupsOf           29.2's normal form of a type name (upper case, spaces and underscores dropped) and the groups a name matches: TTM starts with TTMN; PSI is PSI, or PSI and a digit,
//                                or PSI and one letter no letter follows; DLM contains DLM. A name can match more than one group: the read reports that, and the cell counts in each
//   signOf                       a sender's sign by its predicted transmitter: E (acetylcholine), I (GABA or glutamate), O (anything else, or none)
//   measuresOf                   D1 and D2 onto each group, the spread, and everything 29.3 reports
//   rowsOf, readingsOf, brierOf  29.3's rows (a row needing a group the release does not name is null: NOT WEIGHED), its readings, and 29.4's Brier score over the rows that could be weighed
//   fetchCheck                   FETCH (integrity), with its cross-checks against the record, 12a's circuit and 12a″'s gf-two-step.json
// The measure (29.2), 24.2's in the other direction: D2(g → G) = Σ over the via (PSI) cells x of w(g → x) × w(x → G) / in(x), where in(x) is x's input synapses in the table; a term with in(x) = 0 is
// 0. The unit is synapses onto G weighted by the share of x's input the GF gives. D1(g → G) is the sum of g's own rows onto G's cells. Each sum runs over the file's order (by bodyId), so it is the
// same each run. "The GF" without a side adds the two. The rows compare these as 29.3 words them: TTM every GF ≥ 1 synapse; PSI every GF ≥ 10; DLM-2 D2 > D1; SPREAD the three groups' share < 1/2.
"use strict";
import * as Ear from "./flyEar.mjs";
import * as Two from "./flyGfTwoStep.mjs";

/** Section 29's fixed choices. */
export const JUMP = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 29, registeredAt: "4000c34c7", rows: Object.freeze(["NAMED", "TTM", "PSI", "DLM-2", "SPREAD"]) }),
    gf: Object.freeze({ type: "DNp01", right: 10001, left: 10010 }),                                                  // 12a's two DNp01s (21.2, 24.2)
    groups: Object.freeze(["TTM", "PSI", "DLM"]),
    keys: Object.freeze({ TTM: "TTMN", PSI: "PSI", DLM: "DLM" }),                                                     // 29.2's keys, in the normal form
    rules: Object.freeze({ TTM: "starts", PSI: "key", DLM: "contains" }),                                             // 29.2's three match rules
    labels: Object.freeze({ TTM: "the jump muscle's motor neuron (TTMn)", PSI: "the peripherally synapsing interneuron (PSI)", DLM: "the wing downstroke muscles' motor neurons (DLMn)" }),
    bounds: Object.freeze({ ttmMin: 1, psiMin: 10, spreadMax: 0.5 }),                                                 // "at least one a side", "at least 10 a side", "less than half"
    forecasts: Object.freeze({ FETCH: 0.90, NAMED: 0.80, TTM: 0.70, PSI: 0.55, "DLM-2": 0.80, SPREAD: 0.75 }),
    needs: Object.freeze({ TTM: Object.freeze(["TTM"]), PSI: Object.freeze(["PSI"]), "DLM-2": Object.freeze(["DLM", "PSI"]), SPREAD: Object.freeze(["TTM", "PSI", "DLM"]) }),
    tables: Ear.EAR.tables,                                                                                           // 12a's three tables, as PROVENANCE.md records them
    files: Object.freeze({ outputs: "vendor/male-cns/gf-outputs.json", fetch: "brain/flyDay-stage16.fetch.json", circuit: Ear.EAR.files.circuit, twoStep: Two.TWO.files.inputs }),
    round: "fly-day-stage16",
    name: "every output row of the two Giant Fibers, and of the PSI cells they reach (fly day stage 16, section 29)",
    via: "PSI",
    top: 20,
});

export const GF_IDS = Object.freeze([JUMP.gf.right, JUMP.gf.left]);                // by bodyId
export const SIDE_OF = Object.freeze({ [JUMP.gf.right]: "right", [JUMP.gf.left]: "left" });
export const SIGNS = Two.SIGNS;
export const signOf = Two.signOf;
const zeroG = () => Object.fromEntries([...GF_IDS.map((g) => [g, 0]), ["both", 0]]);
const zeroSign = () => ({ E: 0, I: 0, O: 0 });

/** 29.2's normal form of a type name: upper case, with spaces and underscores dropped. A name that is not a string is "". */
export const normType = (name) => (typeof name === "string" ? name.toUpperCase().replace(/[ _]/g, "") : "");
/** A target's type as the file keys it: its annotation's type, else the weights table's type_post, else "(untyped)". */
export const typeKeyOf = (x) => (typeof x.type === "string" && x.type) || (typeof x.typePost === "string" && x.typePost) || "(untyped)";

/** The groups (29.2) a type name matches, in JUMP.groups' order. A name can match more than one. */
export function groupsOf(name) {
    const n = normType(name), out = [];
    for (const G of JUMP.groups) {
        const k = JUMP.keys[G], rule = JUMP.rules[G];
        if (!n || !k) continue;
        if (rule === "contains") { if (n.includes(k)) out.push(G); continue; }
        if (!n.startsWith(k)) continue;
        if (rule === "starts") { out.push(G); continue; }
        const rest = n.slice(k.length);                                            // "key": the key alone, the key and digits, or the key and one letter no letter follows
        if (rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest)) out.push(G);
    }
    return out;
}

/**
 * Every measure of section 29: { gfs, out, groups, d1, d2, spread, topTypes, byNt, via, viaTop, both, counts, overlap }.
 *   out[g] and out.both: { rows, targets, synapses } -- what each GF's own rows come to;
 *   groups[G]: { types: [{ type, cells, synapses, sides }], cells: [bodyId], named };
 *   d1[G][g] and d1[G].both: the GF's own synapses onto G's cells;
 *   d2[G][g] and d2[G].both: 29.2's two-step sum through the via cells, and d2[G].sign[g]: it split by the via cell's sign;
 *   spread: { synapses, of, share, cells } -- the three groups' cells together against every output synapse;
 *   topTypes: the JUMP.top largest target types, each { type, cells, synapses, sides, nts };
 *   byNt: the output by the target's predicted transmitter, { nt, synapses, cells }, the largest first;
 *   via: [{ bodyId, type, nt, side, fromGf, input, share, rows, synapses }] -- each via cell, what the GFs give it and what it gives out;
 *   viaTop: the via cells' JUMP.top largest targets by synapses, each { type, cells, synapses, groups };
 *   overlap: { circuit, twoStep } -- the output synapses onto cells that 12a's circuit holds, and onto cells that are also inputs of the GFs;
 *   counts: { rows, targets, unannotated, viaCells, viaRows, viaTargets, manyGroups }.
 * file: gf-outputs.json; circuit: ear-circuit.json; twoStep: gf-two-step.json (both for the overlap only, and either may be null).
 */
export function measuresOf(file, circuit = null, twoStep = null) {
    const targets = new Map((file.targets || []).map((t) => [t.bodyId, t]));
    const viaSet = new Set(file.via || []);
    const out = zeroG(), rowsOf = zeroG(), seen = { [JUMP.gf.right]: new Set(), [JUMP.gf.left]: new Set(), both: new Set() };
    const fromGf = new Map();                                                      // bodyId -> { g: synapses }
    for (const [pre, post, w] of file.rows || []) {
        if (!(pre in SIDE_OF)) continue;
        out[pre] += w; out.both += w; rowsOf[pre] += 1; rowsOf.both += 1;
        seen[pre].add(post); seen.both.add(post);
        const by = fromGf.get(post) || zeroG(); by[pre] += w; by.both += w; fromGf.set(post, by);
    }
    // the groups, by the targets' types
    const groups = {}, d1 = {}, d2 = {};
    for (const G of JUMP.groups) {
        const types = new Map(), cells = [];
        for (const t of file.targets || []) {
            if (!groupsOf(typeKeyOf(t)).includes(G)) continue;
            cells.push(t.bodyId);
            const key = typeKeyOf(t), e = types.get(key) || { type: key, cells: 0, synapses: 0, sides: {}, nts: {} };
            const by = fromGf.get(t.bodyId) || zeroG();
            e.cells += 1; e.synapses += by.both; e.sides[sideOf(t)] = (e.sides[sideOf(t)] || 0) + 1; e.nts[Two.ntKeyOf(t.nt)] = (e.nts[Two.ntKeyOf(t.nt)] || 0) + 1;
            types.set(key, e);
        }
        cells.sort((a, b) => a - b);
        groups[G] = { types: [...types.values()].sort((a, b) => b.synapses - a.synapses || (a.type < b.type ? -1 : 1)), cells, named: cells.length > 0 };
        d1[G] = zeroG();
        for (const b of cells) { const by = fromGf.get(b) || zeroG(); for (const g of GF_IDS) d1[G][g] += by[g]; d1[G].both += by.both; }
    }
    // the via cells and the two-step sums
    const viaOut = new Map();                                                      // via bodyId -> Map(target -> synapses)
    for (const [pre, post, w] of file.viaRows || []) {
        if (!viaSet.has(pre)) continue;
        const m = viaOut.get(pre) || new Map(); m.set(post, (m.get(post) || 0) + w); viaOut.set(pre, m);
    }
    const viaTargets = new Map((file.viaTargets || []).map((t) => [t.bodyId, t]));
    for (const G of JUMP.groups) {
        d2[G] = { ...zeroG(), sign: Object.fromEntries([...GF_IDS.map((g) => [g, zeroSign()]), ["both", zeroSign()]]) };
        for (const b of file.via || []) {
            const x = targets.get(b), by = fromGf.get(b) || zeroG(), input = x ? x.inSynapses : 0, m = viaOut.get(b);
            if (!x || !m || !(input > 0)) continue;
            let onto = 0;
            for (const [post, w] of m) { const t = viaTargets.get(post); if (t && groupsOf(typeKeyOf(t)).includes(G)) onto += w; }
            if (!onto) continue;
            const s = signOf(x.nt);
            for (const g of GF_IDS) { const term = (by[g] * onto) / input; d2[G][g] += term; d2[G].sign[g][s] += term; }
            d2[G].both += (by.both * onto) / input; d2[G].sign.both[s] += (by.both * onto) / input;
        }
    }
    // the spread: every cell of any group, against every output synapse
    const union = new Set(JUMP.groups.flatMap((G) => groups[G].cells));
    const spreadSyn = [...union].reduce((s, b) => s + (fromGf.get(b) || zeroG()).both, 0);
    const spread = { synapses: spreadSyn, of: out.both, share: out.both > 0 ? spreadSyn / out.both : null, cells: union.size };
    // what the output touches, by type and by transmitter
    const byType = new Map(), byNt = new Map();
    for (const t of file.targets || []) {
        const by = fromGf.get(t.bodyId) || zeroG(), key = typeKeyOf(t), e = byType.get(key) || { type: key, cells: 0, synapses: 0, sides: {}, nts: {} };
        e.cells += 1; e.synapses += by.both; e.sides[sideOf(t)] = (e.sides[sideOf(t)] || 0) + 1; e.nts[Two.ntKeyOf(t.nt)] = (e.nts[Two.ntKeyOf(t.nt)] || 0) + 1; byType.set(key, e);
        const n = Two.ntKeyOf(t.nt), q = byNt.get(n) || { nt: n, synapses: 0, cells: 0 }; q.synapses += by.both; q.cells += 1; byNt.set(n, q);
    }
    const topTypes = [...byType.values()].sort((a, b) => b.synapses - a.synapses || (a.type < b.type ? -1 : 1)).slice(0, JUMP.top);
    // the via cells themselves, and their largest targets
    const via = (file.via || []).map((b) => {
        const x = targets.get(b), by = fromGf.get(b) || zeroG(), m = viaOut.get(b) || new Map();
        return { bodyId: b, type: x ? typeKeyOf(x) : "(untyped)", nt: Two.ntKeyOf(x && x.nt), side: x ? sideOf(x) : "none", fromGf: { ...by },
            input: x ? x.inSynapses : 0, share: x && x.inSynapses > 0 ? by.both / x.inSynapses : null, rows: m.size, synapses: [...m.values()].reduce((s, w) => s + w, 0) };
    });
    const viaByType = new Map();
    for (const [, m] of viaOut) for (const [post, w] of m) {
        const t = viaTargets.get(post), key = t ? typeKeyOf(t) : "(untyped)", e = viaByType.get(key) || { type: key, cells: new Set(), synapses: 0, groups: t ? groupsOf(typeKeyOf(t)) : [] };
        e.cells.add(post); e.synapses += w; viaByType.set(key, e);
    }
    const viaTop = [...viaByType.values()].map((e) => ({ ...e, cells: e.cells.size })).sort((a, b) => b.synapses - a.synapses || (a.type < b.type ? -1 : 1)).slice(0, JUMP.top);
    // the overlap with what is already read
    const circuitCells = new Set(circuit && Array.isArray(circuit.neurons) ? circuit.neurons.map((n) => n.bodyId) : []);
    const inputCells = new Set(twoStep && Array.isArray(twoStep.inputs) ? twoStep.inputs.map((i) => i.bodyId) : []);
    const overlap = { circuit: 0, twoStep: 0 };
    for (const [b, by] of fromGf) { if (circuitCells.has(b)) overlap.circuit += by.both; if (inputCells.has(b)) overlap.twoStep += by.both; }
    const manyGroups = (file.targets || []).filter((t) => groupsOf(typeKeyOf(t)).length > 1).length;
    return { gfs: file.gfs || [], out: { ...out, rows: rowsOf, targets: Object.fromEntries([...GF_IDS.map((g) => [g, seen[g].size]), ["both", seen.both.size]]) },
        groups, d1, d2, spread, topTypes, byNt: [...byNt.values()].sort((a, b) => b.synapses - a.synapses || (a.nt < b.nt ? -1 : 1)), via, viaTop, overlap,
        counts: { rows: (file.rows || []).length, targets: (file.targets || []).length, unannotated: file.unannotated, viaCells: (file.via || []).length,
            viaRows: (file.viaRows || []).length, viaTargets: (file.viaTargets || []).length, manyGroups } };
}
const sideOf = (t) => (typeof t.somaSide === "string" && t.somaSide) || (typeof t.rootSide === "string" && t.rootSide) || "none";

/** 29.3's rows from the measures: true, false, or null where the release names no cell of a group the row needs (NOT WEIGHED). */
export function rowsOf(M) {
    const named = JUMP.groups.every((G) => M.groups[G].named);
    const need = (row) => JUMP.needs[row].every((G) => M.groups[G].named);
    const B = JUMP.bounds;
    return {
        NAMED: named,
        TTM: need("TTM") ? GF_IDS.every((g) => M.d1.TTM[g] >= B.ttmMin) : null,
        PSI: need("PSI") ? GF_IDS.every((g) => M.d1.PSI[g] >= B.psiMin) : null,
        "DLM-2": need("DLM-2") ? M.d2.DLM.both > M.d1.DLM.both : null,
        SPREAD: need("SPREAD") ? M.spread.share !== null && M.spread.share < B.spreadMax : null,
    };
}
/** 29.3's readings, as inferences: what the rows say about the classic pathway in this release's wiring. */
export const readingsOf = (rows) => ({
    named: rows.NAMED === true,
    firstSynapse: rows.TTM === true && rows.PSI === true ? "BOTH" : rows.TTM === true ? "TTM ONLY" : rows.PSI === true ? "PSI ONLY" : "NEITHER",
    throughPsi: rows["DLM-2"] === true, small: rows.SPREAD === true,
});
/** 29.4's Brier score: FETCH and the rows that could be weighed (a null row is left out, and said so). */
export function brierOf(fetchHeld, rows) {
    const terms = [["FETCH", fetchHeld === true]];
    if (fetchHeld) for (const r of JUMP.registration.rows) if (rows[r] !== null && rows[r] !== undefined) terms.push([r, rows[r] === true]);
    const sum = terms.reduce((s, [r, held]) => s + (JUMP.forecasts[r] - (held ? 1 : 0)) ** 2, 0);
    return { brier: sum / terms.length, n: terms.length, terms: terms.map(([r, held]) => ({ row: r, forecast: JUMP.forecasts[r], held })),
        skipped: fetchHeld && rows ? JUMP.registration.rows.filter((r) => rows[r] === null) : [] };
}

/**
 * FETCH (integrity, 29.3): { held, checks: [{ name, held, detail }] }. outputsText: gf-outputs.json's text; record: the fetch's record (tools/flyGfJumpFetch.mjs);
 * circuitText and twoStepText: 12a's circuit and 12a″'s inputs, for the cells they name (neither is weighed beyond being the committed file).
 */
export function fetchCheck({ outputsText, record, circuitText, twoStepText }) {
    const checks = [], add = (name, held, detail = "") => checks.push({ name, held: !!held, detail });
    let file = null, circuit = null, twoStep = null;
    try { file = JSON.parse(outputsText); } catch { /* left null */ }
    try { circuit = JSON.parse(circuitText); } catch { /* left null */ }
    try { twoStep = JSON.parse(twoStepText); } catch { /* left null */ }
    add("gf-outputs.json parses", !!file);
    add("12a's circuit and 12a″'s inputs parse", !!circuit && !!twoStep);
    if (!file) return { held: false, checks };
    const T = JUMP.tables, src = file.sources || {};
    for (const k of ["annotations", "weights", "neurotransmitters"]) {
        add(`the ${k} table is the release's`, !!src[k] && src[k].file === T[k].file && src[k].sha256 === T[k].sha256, `${(src[k] || {}).file || "none"} ${((src[k] || {}).sha256 || "").slice(0, 8)}`);
    }
    add("the weights table's rows", (src.weights || {}).rows === T.weights.rows, `${(src.weights || {}).rows} of ${T.weights.rows}`);
    add("the file is this section's", file.dataset === "male-cns:v1.0" && file.gfType === JUMP.gf.type && file.viaKey === JUMP.via && file.name === JUMP.name, `${file.gfType}, via ${file.viaKey}`);
    // the record of the fetch
    const r = record || {};
    add("the record is this section's", r.round === JUMP.round && r.section === JUMP.registration.section, `${r.round}, section ${r.section}`);
    // 29.3's rule is "the extract run twice and equal but for fetchedAt": the two runs' RAW hashes always differ, because each file carries the second it was written (29.8 read that wrong and missed)
    const ex = Array.isArray(r.extracts) ? r.extracts : [];
    add("the extract ran twice and gave the same file but for fetchedAt", ex.length === 2 && ex.every((e) => typeof e.sha256 === "string" && e.sha256.length === 64)
        && !!ex[0].canonical && ex[0].canonical === ex[1].canonical, ex.map((e) => `${(e.sha256 || "").slice(0, 8)} (${(e.canonical || "none").slice(0, 8)})`).join(" and "));
    add("the file read here is the one the record names, and the first run's", !!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256 && r.outputs.sha256 === (ex[0] || {}).sha256,
        `${Ear.sha256(outputsText).slice(0, 8)} against ${((r.outputs || {}).sha256 || "none").slice(0, 8)}`);
    add("the record names the three tables the file does", !!r.tables && ["annotations", "weights", "neurotransmitters"].every((k) => r.tables[k] && r.tables[k].file === T[k].file && r.tables[k].sha256 === T[k].sha256));
    // the two Giant Fibers
    const gfs = Array.isArray(file.gfs) ? file.gfs : [];
    add("the two Giant Fibers are 12a's bodies, typed DNp01, on 12a's sides", gfs.length === 2 && GF_IDS.every((g) => gfs.some((x) => x.bodyId === g && x.type === JUMP.gf.type && sideOf(x).toLowerCase().startsWith(SIDE_OF[g][0]))),
        gfs.map((x) => `${x.bodyId} ${x.type} ${sideOf(x)}`).join(", "));
    // the rows and the counts
    const rows = Array.isArray(file.rows) ? file.rows : [], targets = Array.isArray(file.targets) ? file.targets : [];
    add("every row is out of a Giant Fiber, onto a target of the file's, with a weight of at least 1", rowsOntoTargets(rows, targets), `${rows.length} rows`);
    add("the rows are sorted by sender and target, and the targets and via cells by bodyId", sorted(rows) && upwards(targets.map((t) => t.bodyId)) && upwards(file.via || [])
        && upwards((file.viaTargets || []).map((t) => t.bodyId)));
    add("the counts are the rows'", file.gfCount === gfs.length && file.rowCount === rows.length && file.targetCount === targets.length && file.viaCount === (file.via || []).length
        && file.viaRowCount === (file.viaRows || []).length && file.viaTargetCount === (file.viaTargets || []).length
        && file.unannotated === targets.filter((t) => t.type === null && t.instance === null && t.somaSide === null && t.rootSide === null && t.statusLabel === null).length,
        `${file.rowCount} rows, ${file.targetCount} targets, ${file.viaCount} via`);
    add("every target's own input holds what the Giant Fibers give it", ownInput(rows, targets));
    add("the via cells are targets whose type matches the key, and all of them", viaOk(file, targets));
    add("every via row is out of a via cell, and its targets are the file's", viaRowsOk(file));
    return { held: checks.every((c) => c.held), checks };
}
const upwards = (xs) => xs.every((x, i) => i === 0 || xs[i - 1] < x);
const sorted = (rows) => rows.every((r, i) => i === 0 || rows[i - 1][0] < r[0] || (rows[i - 1][0] === r[0] && rows[i - 1][1] < r[1]));
const rowsOntoTargets = (rows, targets) => { const ids = new Set(targets.map((t) => t.bodyId)); return rows.length > 0 && rows.every(([pre, post, w]) => pre in SIDE_OF && ids.has(post) && Number.isInteger(w) && w >= 1); };
function ownInput(rows, targets) {
    const from = new Map(), rowsOnto = new Map();
    for (const [, post, w] of rows) { from.set(post, (from.get(post) || 0) + w); rowsOnto.set(post, (rowsOnto.get(post) || 0) + 1); }
    return targets.every((t) => t.inSynapses >= (from.get(t.bodyId) || 0) && t.inRows >= (rowsOnto.get(t.bodyId) || 0));
}
function viaOk(file, targets) {
    const want = targets.filter((t) => matchesKey(typeKeyOf(t), file.viaKey)).map((t) => t.bodyId).sort((a, b) => a - b);
    const got = [...(file.via || [])].sort((a, b) => a - b);
    return want.length === got.length && want.every((b, i) => b === got[i]);
}
function viaRowsOk(file) {
    const via = new Set(file.via || []), ids = new Set((file.viaTargets || []).map((t) => t.bodyId)), posts = new Set();
    for (const [pre, post, w] of file.viaRows || []) { if (!via.has(pre) || !Number.isInteger(w) || w < 1) return false; posts.add(post); }
    return posts.size === ids.size && [...posts].every((b) => ids.has(b));
}
/** The extract's own match rule for the via key (29.2's "key" rule), so that FETCH holds the file to it. */
export function matchesKey(name, key) {
    const n = normType(name), k = normType(key);
    if (!k || !n.startsWith(k)) return false;
    const rest = n.slice(k.length);
    return rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest);
}
