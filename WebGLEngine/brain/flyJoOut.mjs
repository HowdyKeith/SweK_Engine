// WebGLEngine/brain/flyJoOut.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyJoOut-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 23
// (committed at 61ff0b841, before this file existed).
//
// STAGE 12a': WHERE JO-A'S SYNAPSES GO. Every output synapse of the male CNS's Johnston's organ (JO) cells, onto any body (vendor/male-cns/jo-outputs.json, tools/maleCnsJoOutExtract.py's), counted by
// group, side, type, transmitter and target class, for section 23's rows. 21.11 left three readings of 12a's ESCAPE miss: the male is wired unlike the female; the release's JO-A and JO-B are not Kim's
// A and B; or JO-A is under-built in the release. This module reads what the JO cells' outputs can say about them. Node only; pure: it reads no file.
//   JOOUT                       section 23's fixed choices: the prefix, the groups, the counts, the forecasts, the tables (12a's), the files
//   joGroupOf, cellSideOf, ntOf, classOf    a JO type's group; a JO cell's side (its rootSide); a transmitter; a target's class. (23.2 also fixes a target's side, its somaSide or else its
//                               rootSide; no row and nothing 23.3 reports uses it, so nothing here computes it: 23.7.)
//   numbersOf                   every count the rows and the report use
//   rowsOf, readingsOf, brierOf 23.3's rows, its rules for the readings, and 23.4's Brier score
//   fetchCheck                  FETCH (integrity), with the cross-check against 12a's circuit both ways
// "At most half" is computed by cross-multiplying whole numbers (2 x the first's synapses x the second's cells against the second's synapses x the first's cells), so a tie is a tie (23.2).
"use strict";
import * as Ear from "./flyEar.mjs";

/** Section 23's fixed choices. */
export const JOOUT = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 23, registeredAt: "61ff0b841", rows: Object.freeze(["FEW", "NT-FEW", "TYPED", "TOP-JO", "B-TYPE"]) }),
    prefix: "JO-", joA: "JO-A", joB: "JO-B", unclearA: "JO-A-unclear", gf: "DNp01",
    cells: Object.freeze({ jo: 672, joA: 50, joB: 88, joOther: 534 }),                                               // 21.1's counts
    half: 2,                                                                                                          // "at most half" (FEW, NT-FEW, TYPED) and "at least half" (B-TYPE)
    forecasts: Object.freeze({ FETCH: 0.95, FEW: 0.65, "NT-FEW": 0.80, TYPED: 0.65, "TOP-JO": 0.50, "B-TYPE": 0.40 }),
    tables: Ear.EAR.tables,                                                                                           // 12a's three tables, as PROVENANCE.md records them
    files: Object.freeze({ outputs: "vendor/male-cns/jo-outputs.json", fetch: "brain/flyDay-stage12a-jo.fetch.json", circuit: Ear.EAR.files.circuit }),
    round: "fly-day-stage12a-jo",
    name: "every output synapse of the Johnston's organ cells, onto any body (fly day stage 12a', section 23)",
    top: 20,
});

export const GROUPS = Object.freeze(["joA", "joB", "joOther"]);
export const CLASSES = Object.freeze(["jo", "circuit", "elsewhere"]);
export const NTS = Object.freeze(["acetylcholine", "none", "unclear"]);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ls = (s) => (s === "L" || s === "R" ? s : null);

/** A JO type's group: joA (begins "JO-A"), joB (begins "JO-B"), joOther (any other type beginning "JO-"), or null. */
export function joGroupOf(type) {
    if (typeof type !== "string" || !type.startsWith(JOOUT.prefix)) return null;
    return type.startsWith(JOOUT.joA) ? "joA" : type.startsWith(JOOUT.joB) ? "joB" : "joOther";
}
/** A JO cell's side (23.2, as 21.2): its rootSide, "L" or "R", else null. */
export const cellSideOf = (c) => ls(c.rootSide);
/** A cell's predicted transmitter, as the report counts it: the release's consensus, "none" where it has none. */
export const ntOf = (c) => (typeof c.nt === "string" ? c.nt : "none");
/** A target's class (23.2): jo (its type begins "JO-"), circuit (one of 12a's circuit cells that is not JO), elsewhere. */
export const classOf = (t, circuitIds) => (typeof t.type === "string" && t.type.startsWith(JOOUT.prefix) ? "jo" : circuitIds.has(t.bodyId) ? "circuit" : "elsewhere");

const sum = (a) => a.reduce((s, x) => s + x, 0);
const zeroBy = (keys) => Object.fromEntries(keys.map((k) => [k, 0]));

/**
 * Every count of section 23: { cells, out, bySide, byType, zero, byClass, aOntoJo, aOntoJoType, ntA, ntAType, typedA, gf, top, edges, targets, unannotated }.
 * out: each group's synapses onto every target; per cell is out over cells (the reader's). top: the 20 largest target types of JO-A and of JO-B, an untyped target counted as "(untyped)".
 * outputs: jo-outputs.json; circuit: ear-circuit.json (for the circuit's cells and its two DNp01s).
 */
export function numbersOf(outputs, circuit) {
    if (!outputs || !Array.isArray(outputs.cells) || !Array.isArray(outputs.edges) || !Array.isArray(outputs.targets)) throw new Error("flyJoOut.numbersOf: the outputs { cells, edges, targets }");
    if (!circuit || !Array.isArray(circuit.neurons)) throw new Error("flyJoOut.numbersOf: the circuit { neurons }");
    const cell = new Map(outputs.cells.map((c) => [c.bodyId, c])), tgt = new Map(outputs.targets.map((t) => [t.bodyId, t]));
    const circuitIds = new Set(circuit.neurons.filter((c) => !Ear.isJo(c.type)).map((c) => c.bodyId));
    const gfIds = circuit.neurons.filter((c) => c.type === JOOUT.gf).map((c) => c.bodyId).sort((a, b) => a - b);
    const groupOfCell = (b) => joGroupOf(cell.get(b).type);
    const out = new Map(outputs.cells.map((c) => [c.bodyId, 0])), byClassCell = new Map(outputs.cells.map((c) => [c.bodyId, zeroBy(CLASSES)]));
    const ontoGf = new Map(), aOntoJo = { joA: 0, joB: 0, joOther: 0 }, aOntoJoType = new Map(), topOf = { joA: new Map(), joB: new Map() };
    for (const [pre, post, w] of outputs.edges) {
        const c = cell.get(pre), t = tgt.get(post);
        if (!c || !t) throw new Error(`flyJoOut.numbersOf: the edge ${pre} -> ${post} has no ${c ? "target" : "cell"}`);
        out.set(pre, out.get(pre) + w);
        const k = classOf(t, circuitIds); byClassCell.get(pre)[k] += w;
        const g = groupOfCell(pre);
        if (g === "joA" && k === "jo") { aOntoJo[joGroupOf(t.type)] += w; aOntoJoType.set(t.type, (aOntoJoType.get(t.type) || 0) + w); }
        if (gfIds.includes(post)) { const key = `${c.type}|${post}`; ontoGf.set(key, (ontoGf.get(key) || 0) + w); }
        if (g === "joA" || g === "joB") {
            const ty = typeof t.type === "string" ? t.type : "(untyped)", m = topOf[g], e = m.get(ty) || { synapses: 0, cells: new Set() };
            e.synapses += w; e.cells.add(post); m.set(ty, e);
        }
    }
    const ids = Object.fromEntries(GROUPS.map((g) => [g, outputs.cells.filter((c) => joGroupOf(c.type) === g).map((c) => c.bodyId)]));
    const tot = (list) => sum(list.map((b) => out.get(b)));
    const cells = Object.fromEntries(GROUPS.map((g) => [g, ids[g].length])), outBy = Object.fromEntries(GROUPS.map((g) => [g, tot(ids[g])]));
    const bySide = Object.fromEntries(GROUPS.map((g) => [g, Object.fromEntries(["L", "R", "none"].map((s) => {
        const l = ids[g].filter((b) => (cellSideOf(cell.get(b)) ?? "none") === s); return [s, { cells: l.length, out: tot(l) }];
    }))]));
    const types = [...new Set(outputs.cells.map((c) => c.type))].sort();
    const byType = types.map((ty) => { const l = outputs.cells.filter((c) => c.type === ty).map((c) => c.bodyId); return { type: ty, group: joGroupOf(ty), cells: l.length, out: tot(l) }; });
    const zero = Object.fromEntries(GROUPS.map((g) => [g, ids[g].filter((b) => out.get(b) === 0).length]));
    const byClass = Object.fromEntries(GROUPS.map((g) => [g, Object.fromEntries(CLASSES.map((k) => [k, sum(ids[g].map((b) => byClassCell.get(b)[k]))]))]));
    const ntA = Object.fromEntries([...new Set([...NTS, ...ids.joA.map((b) => ntOf(cell.get(b)))])].map((v) => {
        const l = ids.joA.filter((b) => ntOf(cell.get(b)) === v); return [v, { cells: l.length, out: tot(l) }];
    }));
    const aTypes = [...new Set(ids.joA.map((b) => cell.get(b).type))].sort();
    const ntAType = aTypes.map((t) => ({ type: t, nt: Object.fromEntries([...new Set([...NTS, ...ids.joA.filter((b) => cell.get(b).type === t).map((b) => ntOf(cell.get(b)))])].map((v) => {
        const l = ids.joA.filter((b) => cell.get(b).type === t && ntOf(cell.get(b)) === v); return [v, { cells: l.length, out: tot(l) }];
    })) }));
    const un = ids.joA.filter((b) => cell.get(b).type === JOOUT.unclearA), ty = ids.joA.filter((b) => cell.get(b).type !== JOOUT.unclearA);
    const typedA = { unclear: { cells: un.length, out: tot(un) }, typed: { cells: ty.length, out: tot(ty) } };
    const gfRows = [...ontoGf.entries()].map(([k, w]) => { const [type, gf] = k.split("|"); return { type, gf: Number(gf), group: joGroupOf(type), synapses: w }; })
        .sort((a, b) => (a.type < b.type ? -1 : a.type > b.type ? 1 : a.gf - b.gf));
    const bTypes = [...new Set(gfRows.filter((r) => r.group === "joB").map((r) => r.type))].map((t) => ({ type: t, synapses: sum(gfRows.filter((r) => r.type === t).map((r) => r.synapses)) }))
        .sort((a, b) => b.synapses - a.synapses || (a.type < b.type ? -1 : 1));
    const top = Object.fromEntries(["joA", "joB"].map((g) => [g, [...topOf[g].entries()].map(([type, e]) => ({ type, synapses: e.synapses, cells: e.cells.size }))
        .sort((a, b) => b.synapses - a.synapses || (a.type < b.type ? -1 : 1)).slice(0, JOOUT.top)]));
    return { cells, out: outBy, bySide, byType, zero, byClass, aOntoJo, aOntoJoType: [...aOntoJoType.entries()].map(([type, synapses]) => ({ type, synapses })).sort((a, b) => b.synapses - a.synapses || (a.type < b.type ? -1 : 1)),
        ntA, ntAType, typedA, gf: { ids: gfIds, rows: gfRows, bTypes, bTotal: sum(bTypes.map((x) => x.synapses)) }, top,
        edges: outputs.edges.length, targets: outputs.targets.length, unannotated: outputs.unannotated };
}

/** "x's per cell at most half of y's": 2 x xOut x yCells <= yOut x xCells, both with cells. */
const atMostHalf = (xOut, xCells, yOut, yCells) => xCells > 0 && yCells > 0 && JOOUT.half * xOut * yCells <= yOut * xCells;

/** Section 23.3's rows: { FEW, "NT-FEW", TYPED, "TOP-JO", "B-TYPE" }, each true or false. */
export function rowsOf(N) {
    const c = N.byClass.joA, none = N.ntA.none || { cells: 0, out: 0 }, ach = N.ntA.acetylcholine || { cells: 0, out: 0 };
    return {
        FEW: atMostHalf(N.out.joA, N.cells.joA, N.out.joB, N.cells.joB),
        "NT-FEW": atMostHalf(none.out, none.cells, ach.out, ach.cells),
        TYPED: atMostHalf(N.typedA.unclear.out, N.typedA.unclear.cells, N.typedA.typed.out, N.typedA.typed.cells),
        "TOP-JO": c.jo > c.circuit && c.jo > c.elsewhere,
        "B-TYPE": N.gf.bTotal > 0 && JOOUT.half * N.gf.bTypes[0].synapses >= N.gf.bTotal,
    };
}

/** 23.3's rules for the readings (inferences, not verdicts): { three: "GAINS" | "LOSES", oneTwo: "GAIN" | "NOT SAID", nt: bool, bType: bool }. */
export const readingsOf = (rows) => ({ three: rows.FEW ? "GAINS" : "LOSES", oneTwo: rows.FEW ? "NOT SAID" : "GAIN", nt: !!rows["NT-FEW"], bType: !!rows["B-TYPE"] });

/** 23.4's Brier score: { score, n, terms }. FETCH held: FETCH and the five rows (6 terms); FETCH missed: FETCH's term alone (o = 0). */
export function brierOf(fetchHeld, rows) {
    const f = JOOUT.forecasts;
    const terms = fetchHeld ? [{ row: "FETCH", p: f.FETCH, o: 1 }, ...JOOUT.registration.rows.map((k) => ({ row: k, p: f[k], o: rows[k] ? 1 : 0 }))] : [{ row: "FETCH", p: f.FETCH, o: 0 }];
    return { score: terms.reduce((s, t) => s + (t.p - t.o) ** 2, 0) / terms.length, n: terms.length, terms };
}

/**
 * FETCH (integrity, 23.3): { held, checks: [{ name, held, detail }] }. outputsText: the committed outputs' text; record: the fetch's record (tools/flyJoOutFetch.mjs); circuitText: 12a's circuit.
 */
export function fetchCheck({ outputsText, record, circuitText }) {
    const T = JOOUT.tables, checks = [], add = (name, held, detail = "") => checks.push({ name, held: !!held, detail });
    let o = null, c = null;
    try { o = JSON.parse(outputsText); } catch { o = null; }
    try { c = JSON.parse(circuitText); } catch { c = null; }
    if (!o || !Array.isArray(o.cells) || !Array.isArray(o.edges) || !Array.isArray(o.targets)) { add("the outputs are outputs { cells, edges, targets }", false); return { held: false, checks }; }
    if (!c || !Array.isArray(c.neurons) || !Array.isArray(c.edges)) { add("12a's circuit is a circuit { neurons, edges }", false); return { held: false, checks }; }
    const src = o.sources || {}, rt = (record && record.tables) || {};
    for (const k of Ear.TABLES) {
        const s = src[k];
        add(`the outputs' ${k} table is PROVENANCE.md's${k === "weights" ? ", all its rows read" : ""}`, s && s.file === T[k].file && s.sha256 === T[k].sha256 && (k !== "weights" || s.rows === T.weights.rows),
            s ? `${s.file}, ${String(s.sha256).slice(0, 12)}...${k === "weights" ? ` (${s.rows} rows)` : ""}` : "none");
    }
    add("the fetch hashed the same three tables", Ear.TABLES.every((k) => rt[k] && rt[k].file === T[k].file && rt[k].sha256 === T[k].sha256), Ear.TABLES.map((k) => (rt[k] ? String(rt[k].sha256).slice(0, 12) : "none")).join(", "));
    add("the record is stage 12a′'s fetch", record && record.round === JOOUT.round && record.section === JOOUT.registration.section, record ? `${record.round}, section ${record.section}` : "none");
    const ex = record && Array.isArray(record.extracts) ? record.extracts : [], mine = Ear.sha256(Ear.canonicalCircuit(outputsText));
    add("the extract ran twice and gave the same outputs but for fetchedAt", ex.length === 2 && ex[0].canonical === ex[1].canonical, ex.map((e) => String(e.canonical).slice(0, 12)).join(" | "));
    add("the committed outputs are those outputs", ex.length === 2 && ex[0].canonical === mine, mine.slice(0, 12));
    const cs = c.sources || {};
    add("the outputs and 12a's circuit were made from the same three tables", Ear.TABLES.every((k) => src[k] && cs[k] && src[k].sha256 === cs[k].sha256 && src[k].file === cs[k].file));
    add("its cells are every body whose type begins JO-", o.prefix === JOOUT.prefix && o.cells.every((x) => typeof x.type === "string" && x.type.startsWith(JOOUT.prefix)), `${JSON.stringify(o.prefix)}, ${o.cells.length} cells`);
    const key = (x) => `${x.bodyId}|${x.type}|${x.rootSide}`, mineJo = o.cells.map(key).sort(), theirs = c.neurons.filter((x) => Ear.isJo(x.type)).map(key).sort();
    const nA = o.cells.filter((x) => joGroupOf(x.type) === "joA").length, nB = o.cells.filter((x) => joGroupOf(x.type) === "joB").length;
    add("they are 12a's circuit's JO cells, the same bodies, types and sides: 672, JO-A 50 and JO-B 88 (21.1)", eq(mineJo, theirs) && o.cells.length === JOOUT.cells.jo && nA === JOOUT.cells.joA && nB === JOOUT.cells.joB,
        `${o.cells.length} (circuit ${theirs.length}), ${nA}, ${nB}`);
    const ids = new Set(o.cells.map((x) => x.bodyId)), tIds = o.targets.map((t) => t.bodyId), tSet = new Set(tIds), pairs = new Set(o.edges.map((e) => `${e[0]}|${e[1]}`));
    const posts = new Set(o.edges.map((e) => e[1]));
    add("every edge comes from one of its cells, once a pair, and its targets are its edges' targets, each once",
        o.edges.every((e) => ids.has(e[0]) && Number.isInteger(e[2]) && e[2] > 0) && pairs.size === o.edges.length && tSet.size === tIds.length && tSet.size === posts.size && [...posts].every((p) => tSet.has(p)),
        `${o.edges.length} edges, ${pairs.size} pairs, ${tIds.length} targets`);
    const inC = new Set(c.neurons.map((x) => x.bodyId)), cw = new Map(c.edges.filter((e) => ids.has(e[0])).map((e) => [`${e[0]}|${e[1]}`, e[2]]));
    const mineInC = o.edges.filter((e) => inC.has(e[1])), bad = mineInC.filter((e) => cw.get(`${e[0]}|${e[1]}`) !== e[2]), missing = [...cw.keys()].filter((k) => !pairs.has(k));
    add("every edge from a JO cell onto a circuit cell is the circuit's, with its weight, and every circuit edge from a JO cell is here", bad.length === 0 && missing.length === 0 && mineInC.length === cw.size,
        `${mineInC.length} here, ${cw.size} in the circuit${bad.length ? `; ${bad.length} differ` : ""}${missing.length ? `; ${missing.length} missing` : ""}`);
    const cn = new Map(c.neurons.map((x) => [x.bodyId, x])), F4 = ["type", "instance", "somaSide", "rootSide"];
    const tc = o.targets.filter((t) => cn.has(t.bodyId)), tBad = tc.filter((t) => F4.some((f) => (t[f] ?? null) !== (cn.get(t.bodyId)[f] ?? null)));
    add("every target that is a circuit cell has the circuit's type, instance, somaSide and rootSide; the counts in the head are the file's",
        tBad.length === 0 && o.cellCount === o.cells.length && o.edgeCount === o.edges.length && o.targetCount === o.targets.length && Number.isInteger(o.unannotated) && o.unannotated >= 0
        && o.unannotated <= o.targets.length, `${tc.length} such targets${tBad.length ? `, ${tBad.length} differ` : ""}`);
    return { held: checks.every((x) => x.held), checks };
}
