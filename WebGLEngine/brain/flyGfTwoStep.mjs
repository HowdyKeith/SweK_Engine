// WebGLEngine/brain/flyGfTwoStep.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGfTwoStep-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 24
// (committed at 2414fcdbf, before this file existed).
//
// STAGE 12a″: DOES JO-A REACH THE GIANT FIBER IN TWO STEPS? 23.8 found that the release's JO-A cells give the two Giant Fibers (GFs) 3 synapses directly, and 98.0% of their output to bodies outside
// JO and 12a's circuit. This module weighs the routes of two steps, through the GFs' direct inputs, for section 24's rows. Node only; pure: it reads no file.
//   TWO                          section 24's fixed choices: the GFs and their sides, FOLLOW-UP 1's counts, the bounds, the forecasts, the tables (12a's), the files
//   signOf                       an intermediate's sign by its predicted transmitter: E (acetylcholine), I (GABA or glutamate), O (anything else, or none)
//   ntKeyOf, typeKeyOf           a transmitter and an input's type as tools/maleCnsGfInputs.py (FOLLOW-UP 1) keys them, for FETCH's cross-checks with its file
//   measuresOf                   D1, E2, I2 and O2 for each group onto each GF, and everything 24.3 reports
//   rowsOf, readingsOf, brierOf  24.3's rows, its rules for the readings, and 24.4's Brier score
//   fetchCheck                   FETCH (integrity), with its cross-checks against jo-outputs.json, 12a's circuit and giant-fiber-input-signs.json
// The measure (24.2): D2(S, g) = Σ over g's inputs x that are not JO cells of w(x → g) × w(S → x) / in(x), where in(x) is x's input synapses in the table; a term with in(x) = 0 is 0. w(S → x) and D1
// come from jo-outputs.json, w(x → g) and in(x) from gf-two-step.json. Each sum runs over the inputs in the file's order (by bodyId), so it is the same each run. D2 is E2 + I2 + O2, and "the GF"
// (both) adds the two GFs' values. The rows compare these floating-point sums as 24.3 words them: TWO-A D2 ≥ 10 D1; A-INHIB I2 > E2; B-EXCITE D1 + E2 > I2; SONG-INHIB 4 I2 ≥ D1 onto the left GF,
// JO-A and JO-B together; OUTSIDE 2 D2(through cells not in 12a's circuit) ≥ D2.
"use strict";
import * as Ear from "./flyEar.mjs";
import * as Jo from "./flyJoOut.mjs";

/** Section 24's fixed choices. */
export const TWO = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 24, registeredAt: "2414fcdbf", rows: Object.freeze(["TWO-A", "A-INHIB", "B-EXCITE", "SONG-INHIB", "OUTSIDE"]) }),
    gf: Object.freeze({ type: "DNp01", right: 10001, left: 10010 }),                                                  // 12a's two DNp01s (24.2)
    followUp1: Object.freeze({ rows: 1455, cells: 1261, synapses: 36735, lcCells: 311, lcTypes: Object.freeze(["LC4", "LPLC2"]) }),   // brain/FLY_VISUAL_INPUTS_WIP.md's FOLLOW-UP 1
    bounds: Object.freeze({ twoA: 10, songInhib: 4, outside: 2 }),                                                    // "at least 10 times", "at least a quarter", "at least half"
    forecasts: Object.freeze({ FETCH: 0.93, "TWO-A": 0.85, "A-INHIB": 0.70, "B-EXCITE": 0.95, "SONG-INHIB": 0.25, OUTSIDE: 0.95 }),
    tables: Ear.EAR.tables,                                                                                           // 12a's three tables, as PROVENANCE.md records them
    files: Object.freeze({ inputs: "vendor/male-cns/gf-two-step.json", fetch: "brain/flyDay-stage12a-two.fetch.json", outputs: Jo.JOOUT.files.outputs, circuit: Ear.EAR.files.circuit,
        signs: Ear.EAR.files.gfSigns }),
    round: "fly-day-stage12a-two",
    name: "every input row of the two Giant Fibers, with each input's own input (fly day stage 12a″, section 24)",
    top: 20,
});

export const GROUPS = Jo.GROUPS;                                                   // joA, joB, joOther (23.2's)
export const SIGNS = Object.freeze(["E", "I", "O"]);
export const GF_IDS = Object.freeze([TWO.gf.right, TWO.gf.left]);                  // by bodyId
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const zeroG = () => Object.fromEntries(GF_IDS.map((g) => [g, 0]));
const byKey = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);

/** An intermediate's sign (24.2) by its predicted transmitter: "E" acetylcholine, "I" GABA or glutamate, "O" anything else or none. Case and surrounding blanks are not weighed. */
export function signOf(nt) {
    const v = typeof nt === "string" ? nt.trim().toLowerCase() : "";
    return v === "acetylcholine" ? "E" : v === "gaba" || v === "glutamate" ? "I" : "O";
}
/** A transmitter as tools/maleCnsGfInputs.py keys it: trimmed and lower-cased, "unknown" where there is none. */
export const ntKeyOf = (nt) => (typeof nt === "string" ? nt.trim().toLowerCase() : "") || "unknown";
/** An input's type as tools/maleCnsGfInputs.py keys it: its annotation's type, else the weights table's type_pre, else "(untyped)". */
export const typeKeyOf = (x) => (typeof x.type === "string" && x.type) || (typeof x.typePre === "string" && x.typePre) || "(untyped)";

/**
 * Every measure of section 24: { gfs, drive, outside, through, inter, byType, byNt, counts }.
 *   drive[S][g] and drive[S].both: { D1, E2, I2, O2, D2 }, for each group S and GF g (its bodyId);
 *   outside[S][g] and outside[S].both: S's two-step drive through intermediates that are not 12a's circuit cells, all signs;
 *   through[S]: { both, gf: { g: { E2, I2, O2 } }, cells: [{ bodyId, type, nt, term }] }, S's two-step drive through those that are: in all, onto each GF by sign, and cell by cell, the largest first;
 *   inter.joA and inter.joB: the 20 largest intermediate types by their terms onto the GF, each { type, term, nts, cells, from, input, onto }: the transmitters of its cells that the group reaches,
 *     their number, the group's synapses onto them, their own input, and their synapses onto each GF;
 *   byType: each JO-A and JO-B type's { type, group, E2, I2, O2 } onto the GF;
 *   byNt[g]: each GF's inputs by transmitter (ntKeyOf), { synapses, cells }, the largest first;
 *   counts: { rows, inputs, unannotated, intermediates, synapses: { g, both } }.
 * inputs: gf-two-step.json; outputs: jo-outputs.json; circuit: ear-circuit.json (for its cells).
 */
export function measuresOf(inputs, outputs, circuit) {
    if (!inputs || !Array.isArray(inputs.rows) || !Array.isArray(inputs.inputs)) throw new Error("flyGfTwoStep.measuresOf: the inputs { rows, inputs }");
    if (!outputs || !Array.isArray(outputs.cells) || !Array.isArray(outputs.edges)) throw new Error("flyGfTwoStep.measuresOf: the outputs { cells, edges }");
    if (!circuit || !Array.isArray(circuit.neurons)) throw new Error("flyGfTwoStep.measuresOf: the circuit { neurons }");
    const G = GF_IDS, inp = new Map(inputs.inputs.map((x) => [x.bodyId, x])), cell = new Map(outputs.cells.map((c) => [c.bodyId, c]));
    const inCircuit = new Set(circuit.neurons.filter((c) => !Ear.isJo(c.type)).map((c) => c.bodyId));
    const toGf = new Map();
    for (const [pre, post, w] of inputs.rows) {
        if (!G.includes(post)) throw new Error(`flyGfTwoStep.measuresOf: the row ${pre} -> ${post} is not onto a Giant Fiber`);
        if (!inp.has(pre)) throw new Error(`flyGfTwoStep.measuresOf: the row ${pre} -> ${post} has no input`);
        const m = toGf.get(pre) || zeroG(); m[post] += w; toGf.set(pre, m);
    }
    const d1 = Object.fromEntries(GROUPS.map((S) => [S, zeroG()])), fromJo = new Map();
    for (const [pre, post, w] of outputs.edges) {
        const c = cell.get(pre), S = c ? Jo.joGroupOf(c.type) : null;
        if (!S) throw new Error(`flyGfTwoStep.measuresOf: the edge ${pre} -> ${post} has no JO cell`);
        if (G.includes(post)) d1[S][post] += w;
        if (!inp.has(post)) continue;
        const e = fromJo.get(post) || { joA: 0, joB: 0, joOther: 0, type: new Map() };
        e[S] += w; e.type.set(c.type, (e.type.get(c.type) || 0) + w); fromJo.set(post, e);
    }
    const two = Object.fromEntries(GROUPS.map((S) => [S, Object.fromEntries(G.map((g) => [g, { E2: 0, I2: 0, O2: 0 }]))]));
    const out = Object.fromEntries(GROUPS.map((S) => [S, zeroG()])), thr = Object.fromEntries(GROUPS.map((S) => [S, []])), inter = { joA: new Map(), joB: new Map() };
    const thrG = Object.fromEntries(GROUPS.map((S) => [S, Object.fromEntries(G.map((g) => [g, { E2: 0, I2: 0, O2: 0 }]))]));
    const abTypes = [...new Set(outputs.cells.map((c) => c.type).filter((t) => ["joA", "joB"].includes(Jo.joGroupOf(t))))].sort();
    const byT = new Map(abTypes.map((t) => [t, { type: t, group: Jo.joGroupOf(t), E2: 0, I2: 0, O2: 0 }]));
    let intermediates = 0;
    for (const x of inputs.inputs) {
        if (Ear.isJo(x.type)) continue;                                                              // a JO cell is no intermediate
        intermediates++;
        const f = fromJo.get(x.bodyId), n = x.inSynapses;
        if (!f || !(n > 0)) continue;                                                                // no JO cell reaches x, or in(x) = 0: every term through x is 0
        const to = toGf.get(x.bodyId) || zeroG(), key = `${signOf(x.nt)}2`, inC = inCircuit.has(x.bodyId), ty = typeKeyOf(x);
        for (const S of GROUPS) {
            if (!(f[S] > 0)) continue;
            let both = 0;
            for (const g of G) { const t = (to[g] * f[S]) / n; two[S][g][key] += t; if (inC) thrG[S][g][key] += t; else out[S][g] += t; both += t; }
            if (inC) thr[S].push({ bodyId: x.bodyId, type: ty, nt: ntKeyOf(x.nt), term: both });
            if (S === "joOther") continue;
            const e = inter[S].get(ty) || { type: ty, term: 0, nts: new Map(), cells: 0, from: 0, input: 0, onto: zeroG() }, k = ntKeyOf(x.nt);
            e.term += both; e.cells += 1; e.from += f[S]; e.input += n; for (const g of G) e.onto[g] += to[g];
            e.nts.set(k, (e.nts.get(k) || 0) + 1); inter[S].set(ty, e);
        }
        for (const [T, w] of f.type) { const e = byT.get(T); if (e) for (const g of G) e[key] += (to[g] * w) / n; }
    }
    const drive = {}, outside = {}, through = {};
    for (const S of GROUPS) {
        drive[S] = {};
        for (const g of G) { const t = two[S][g]; drive[S][g] = { D1: d1[S][g], E2: t.E2, I2: t.I2, O2: t.O2, D2: t.E2 + t.I2 + t.O2 }; }
        const a = drive[S][G[0]], b = drive[S][G[1]], s = { E2: a.E2 + b.E2, I2: a.I2 + b.I2, O2: a.O2 + b.O2 };
        drive[S].both = { D1: a.D1 + b.D1, ...s, D2: s.E2 + s.I2 + s.O2 };
        outside[S] = { ...out[S], both: out[S][G[0]] + out[S][G[1]] };
        through[S] = { both: thr[S].reduce((acc, c) => acc + c.term, 0), gf: thrG[S], cells: [...thr[S]].sort((p, q) => q.term - p.term || p.bodyId - q.bodyId) };
    }
    const interOf = (m) => [...m.values()].map((e) => ({ ...e, nts: Object.fromEntries([...e.nts.entries()].sort((p, q) => q[1] - p[1] || byKey(p, q))) }))
        .sort((p, q) => q.term - p.term || byKey([p.type], [q.type])).slice(0, TWO.top);
    const byNt = {};
    for (const g of G) {
        const m = new Map();
        for (const x of inputs.inputs) {
            const to = toGf.get(x.bodyId);
            if (!to || !(to[g] > 0)) continue;
            const k = ntKeyOf(x.nt), e = m.get(k) || { synapses: 0, cells: 0 }; e.synapses += to[g]; e.cells += 1; m.set(k, e);
        }
        byNt[g] = Object.fromEntries([...m.entries()].sort((p, q) => q[1].synapses - p[1].synapses || byKey(p, q)));
    }
    const syn = zeroG(); for (const [, post, w] of inputs.rows) syn[post] += w;
    return { gfs: [...G], drive, outside, through, inter: { joA: interOf(inter.joA), joB: interOf(inter.joB) }, byType: [...byT.values()], byNt,
        counts: { rows: inputs.rows.length, inputs: inputs.inputs.length, unannotated: inputs.unannotated, intermediates, synapses: { ...syn, both: syn[G[0]] + syn[G[1]] } } };
}

/** Section 24.3's rows: { "TWO-A", "A-INHIB", "B-EXCITE", "SONG-INHIB", OUTSIDE }, each true or false. */
export function rowsOf(M) {
    const a = M.drive.joA.both, b = M.drive.joB.both, L = TWO.gf.left, la = M.drive.joA[L], lb = M.drive.joB[L], B = TWO.bounds;
    return {
        "TWO-A": a.D2 >= B.twoA * a.D1,
        "A-INHIB": a.I2 > a.E2,
        "B-EXCITE": b.D1 + b.E2 > b.I2,
        "SONG-INHIB": B.songInhib * (la.I2 + lb.I2) >= la.D1 + lb.D1,
        OUTSIDE: B.outside * M.outside.joA.both >= a.D2,
    };
}

/** 24.3's rules for what the read can say (inferences, not verdicts): { twoA: "STRONG" | "NONE STRONG", inhibitory, bExcite, songInhib, outside }. The route's sign is read only with TWO-A. */
export const readingsOf = (rows) => ({ twoA: rows["TWO-A"] ? "STRONG" : "NONE STRONG", inhibitory: !!(rows["TWO-A"] && rows["A-INHIB"]), bExcite: !!rows["B-EXCITE"], songInhib: !!rows["SONG-INHIB"],
    outside: !!rows.OUTSIDE });

/** 24.4's Brier score: { score, n, terms }. FETCH held: FETCH and the five rows (6 terms); FETCH missed: FETCH's term alone (o = 0). */
export function brierOf(fetchHeld, rows) {
    const f = TWO.forecasts;
    const terms = fetchHeld ? [{ row: "FETCH", p: f.FETCH, o: 1 }, ...TWO.registration.rows.map((k) => ({ row: k, p: f[k], o: rows[k] ? 1 : 0 }))] : [{ row: "FETCH", p: f.FETCH, o: 0 }];
    return { score: terms.reduce((s, t) => s + (t.p - t.o) ** 2, 0) / terms.length, n: terms.length, terms };
}

/**
 * FETCH (integrity, 24.3): { held, checks: [{ name, held, detail }] }. inputsText: the committed inputs' text; record: the fetch's record (tools/flyGfTwoStepFetch.mjs); outputsText, circuitText and
 * signsText: jo-outputs.json, 12a's circuit and giant-fiber-input-signs.json. The fields of the cross-checks with giant-fiber-input-signs.json were settled by the build, before the fetch (24.7).
 */
export function fetchCheck({ inputsText, record, outputsText, circuitText, signsText }) {
    const T = TWO.tables, G = GF_IDS, F1 = TWO.followUp1, checks = [], add = (name, held, detail = "") => checks.push({ name, held: !!held, detail });
    const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };
    const f = parse(inputsText), o = parse(outputsText), c = parse(circuitText), s = parse(signsText), q3 = s && s.Q3;
    if (!f || !Array.isArray(f.gfs) || !Array.isArray(f.rows) || !Array.isArray(f.inputs)) { add("the inputs are inputs { gfs, rows, inputs }", false); return { held: false, checks }; }
    if (!o || !Array.isArray(o.cells) || !Array.isArray(o.edges)) { add("jo-outputs.json is outputs { cells, edges }", false); return { held: false, checks }; }
    if (!c || !Array.isArray(c.neurons) || !Array.isArray(c.edges)) { add("12a's circuit is a circuit { neurons, edges }", false); return { held: false, checks }; }
    if (!s || !Array.isArray(s.giantFibers) || !q3 || !Array.isArray(q3.types) || !q3.byConsensusNt || typeof q3.byConsensusNt !== "object" || !Array.isArray(s.lcCells)) {
        add("giant-fiber-input-signs.json is FOLLOW-UP 1's { giantFibers, Q3 { types, byConsensusNt }, lcCells }", false); return { held: false, checks };
    }
    const src = f.sources || {}, rt = (record && record.tables) || {};
    for (const k of Ear.TABLES) {
        const x = src[k];
        add(`the inputs' ${k} table is PROVENANCE.md's${k === "weights" ? ", all its rows read" : ""}`, x && x.file === T[k].file && x.sha256 === T[k].sha256 && (k !== "weights" || x.rows === T.weights.rows),
            x ? `${x.file}, ${String(x.sha256).slice(0, 12)}...${k === "weights" ? ` (${x.rows} rows)` : ""}` : "none");
    }
    add("the fetch hashed the same three tables", Ear.TABLES.every((k) => rt[k] && rt[k].file === T[k].file && rt[k].sha256 === T[k].sha256), Ear.TABLES.map((k) => (rt[k] ? String(rt[k].sha256).slice(0, 12) : "none")).join(", "));
    add("the record is stage 12a″'s fetch", record && record.round === TWO.round && record.section === TWO.registration.section, record ? `${record.round}, section ${record.section}` : "none");
    const ex = record && Array.isArray(record.extracts) ? record.extracts : [], mine = Ear.sha256(Ear.canonicalCircuit(inputsText));
    add("the extract ran twice and gave the same inputs but for fetchedAt", ex.length === 2 && ex[0].canonical === ex[1].canonical, ex.map((e) => String(e.canonical).slice(0, 12)).join(" | "));
    add("the committed inputs are those inputs", ex.length === 2 && ex[0].canonical === mine, mine.slice(0, 12));
    const same = (t) => Ear.TABLES.every((k) => t && t[k] && t[k].sha256 === T[k].sha256), others = [["jo-outputs.json", o.sources], ["the circuit", c.sources], ["giant-fiber-input-signs.json", s.tables]];
    add("jo-outputs.json, 12a's circuit and giant-fiber-input-signs.json were made from the same three tables", others.every(([, t]) => same(t)), others.filter(([, t]) => !same(t)).map(([n]) => `not ${n}`).join(", "));
    const idsOf = (l) => l.map((x) => x.bodyId).sort((a, b) => a - b), cGf = c.neurons.filter((x) => x.type === TWO.gf.type);
    const sideOf = (b) => { const x = cGf.find((y) => y.bodyId === b); return x ? Ear.sideOf(x) : null; };
    add("the Giant Fibers are 12a's two DNp01s, 10001 on the right and 10010 on the left: the inputs', the circuit's and giant-fiber-input-signs.json's",
        f.gfType === TWO.gf.type && f.gfs.every((x) => x.type === TWO.gf.type) && eq(idsOf(f.gfs), G) && eq(idsOf(cGf), G) && sideOf(TWO.gf.right) === "R" && sideOf(TWO.gf.left) === "L"
        && eq(idsOf(s.giantFibers), G), `${idsOf(f.gfs).join(", ")} | ${idsOf(cGf).join(", ")} (${G.map(sideOf).join(", ")}) | ${idsOf(s.giantFibers).join(", ")}`);
    const pairs = new Set(f.rows.map((r) => `${r[0]}|${r[1]}`)), pres = new Set(f.rows.map((r) => r[0])), inIds = f.inputs.map((x) => x.bodyId), inSet = new Set(inIds);
    const goodRows = f.rows.every((r) => Array.isArray(r) && r.length === 3 && Number.isInteger(r[0]) && G.includes(r[1]) && Number.isInteger(r[2]) && r[2] > 0);
    const goodIn = f.inputs.every((x) => Number.isInteger(x.inSynapses) && Number.isInteger(x.inRows) && x.inRows >= 0 && x.inRows <= x.inSynapses && (x.inRows === 0) === (x.inSynapses === 0));
    const head = f.gfCount === f.gfs.length && f.rowCount === f.rows.length && f.inputCount === f.inputs.length && Number.isInteger(f.unannotated) && f.unannotated >= 0 && f.unannotated <= f.inputs.length;
    add("the file is every input row of the two Giant Fibers: whole positive weights onto them, once a pair; its inputs are its rows' sources, each once, with whole inputs of their own; the head's counts are the file's",
        goodRows && pairs.size === f.rows.length && inSet.size === inIds.length && inSet.size === pres.size && [...pres].every((p) => inSet.has(p)) && goodIn && head,
        `${f.rows.length} rows, ${pairs.size} pairs, ${inIds.length} inputs, ${pres.size} sources`);
    const total = f.rows.reduce((a, r) => a + r[2], 0);
    add("FOLLOW-UP 1's counts: 1,455 rows from 1,261 input cells, 36,735 synapses", f.rows.length === F1.rows && f.inputs.length === F1.cells && total === F1.synapses,
        `${f.rows.length} rows, ${f.inputs.length} inputs, ${total} synapses`);
    const key = (r) => `${r[0]}|${r[1]}|${r[2]}`, joIds = new Set(o.cells.map((x) => x.bodyId)), typeOf = new Map(f.inputs.map((x) => [x.bodyId, x.type]));
    const mineJo = f.rows.filter((r) => joIds.has(r[0]) || Ear.isJo(typeOf.get(r[0]))).map(key).sort(), theirsJo = o.edges.filter((e) => G.includes(e[1])).map(key).sort();
    add("every row onto a Giant Fiber from a JO cell is jo-outputs.json's, with its weight, and every edge there onto a Giant Fiber is here", eq(mineJo, theirsJo), `${mineJo.length} here, ${theirsJo.length} there`);
    const cIds = new Set(c.neurons.map((x) => x.bodyId)), mineC = f.rows.filter((r) => cIds.has(r[0])).map(key).sort(), theirsC = c.edges.filter((e) => G.includes(e[1])).map(key).sort();
    add("every row onto a Giant Fiber from a cell of 12a's circuit is the circuit's, with its weight, and every circuit edge onto a Giant Fiber is here", eq(mineC, theirsC),
        `${mineC.length} here, ${theirsC.length} in the circuit`);
    add("the totals are giant-fiber-input-signs.json's (Q3's synapses and input cells)", q3.totalSynapses === total && q3.inputCells === f.inputs.length,
        `${total} and ${q3.totalSynapses} synapses, ${f.inputs.length} and ${q3.inputCells} cells`);
    const to = new Map();
    for (const [p, g, w] of f.rows) { if (!G.includes(g)) continue; const m = to.get(p) || zeroG(); m[g] += w; to.set(p, m); }
    const onto = (b, g) => (to.get(b) || zeroG())[g], tot = (b) => onto(b, G[0]) + onto(b, G[1]);
    const nt = new Map(); for (const x of f.inputs) { const k = ntKeyOf(x.nt); nt.set(k, (nt.get(k) || 0) + tot(x.bodyId)); }
    const mineNt = [...nt.entries()].sort(byKey), theirsNt = Object.entries(q3.byConsensusNt).sort(byKey);
    add("the synapses by transmitter are giant-fiber-input-signs.json's (Q3.byConsensusNt)", eq(mineNt, theirsNt), `${mineNt.length} transmitters here, ${theirsNt.length} there`);
    const ty = new Map();
    for (const x of f.inputs) { const k = typeKeyOf(x), e = ty.get(k) || { per: zeroG(), cells: 0 }; for (const g of G) e.per[g] += onto(x.bodyId, g); e.cells += 1; ty.set(k, e); }
    const mineTy = [...ty.entries()].map(([k, e]) => [k, e.per[G[0]], e.per[G[1]], e.per[G[0]] + e.per[G[1]], e.cells]).sort(byKey);
    const theirsTy = q3.types.map((x) => { const p = x.perGiantFiber || {}; return [x.type, p[String(G[0])] ?? 0, p[String(G[1])] ?? 0, x.synapses, x.cells]; }).sort(byKey);
    add("each input type's synapses onto each Giant Fiber, in all, and its cells are giant-fiber-input-signs.json's (Q3.types), both ways", eq(mineTy, theirsTy), `${mineTy.length} types here, ${theirsTy.length} there`);
    const lc = (x) => F1.lcTypes.includes(typeKeyOf(x)), byId = (a, b) => a[0] - b[0];
    const label = (l) => (l === null || l === undefined ? null : String(l));                                                              // FOLLOW-UP 1's tool keeps str(statusLabel), or none
    const mineLc = f.inputs.filter(lc).map((x) => [x.bodyId, typeKeyOf(x), x.somaSide ?? null, label(x.statusLabel), onto(x.bodyId, G[0]), onto(x.bodyId, G[1]), tot(x.bodyId), ntKeyOf(x.nt)]).sort(byId);
    const theirsLc = s.lcCells.map((y) => { const p = y.synapses || {}; return [y.bodyId, y.type, y.side ?? null, y.statusLabel ?? null, p[String(G[0])] ?? 0, p[String(G[1])] ?? 0, y.total, y.consensus_nt]; }).sort(byId);
    add("each of giant-fiber-input-signs.json's 311 LC cells is an input here, with its type, somaSide, statusLabel, transmitter and synapses onto each Giant Fiber, and every LC input here is one of them",
        theirsLc.length === F1.lcCells && eq(mineLc, theirsLc), `${mineLc.length} here, ${theirsLc.length} there`);
    const joIn = new Map(); for (const [, post, w] of o.edges) joIn.set(post, (joIn.get(post) || 0) + w);
    const short = f.inputs.filter((x) => !(x.inSynapses >= (joIn.get(x.bodyId) || 0)));
    add("every input's own input is at least its synapses from JO cells (jo-outputs.json's)", short.length === 0,
        `${f.inputs.filter((x) => joIn.has(x.bodyId)).length} inputs with JO input${short.length ? `; ${short.length} short` : ""}`);
    return { held: checks.every((x) => x.held), checks };
}
