// WebGLEngine/brain/flyEar.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEar-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 21
// (committed at a6d049ed7, before this file existed).
//
// A DAY IN THE LIFE, STAGE 12a: THE EAR'S FIRST SYNAPSE IN THE MALE CNS, AGAINST ONE FEMALE BRAIN'S. Kim et al. 2020 (J Comp Neurol 528:2068-2098, PMC7676477) traced it on the right side of a female
// brain: the low-frequency JO-B neurons of Johnston's organ onto the song relay (AMMC-B1), the high-frequency JO-A neurons onto the Giant Fiber (GF). This module reads the same split out of the male
// CNS's circuit (vendor/male-cns/ear-circuit.json, tools/maleCnsEarExtract.py's), with the release's aPN1 types standing in for AMMC-B1 (21.2). Node only; pure: it reads no file.
//   EAR                 section 21's fixed choices: the fetch's cells, the groups, Kim's Table 9, the bounds, the forecasts, the tables, the files
//   sideOf, groupsOf    a cell's side (21.2: a JO body's rootSide, any other cell's somaSide; L or R, else none) and a circuit's cells by group
//   synOf, makersOf     the synapses from one set of cells onto another, summed; how many cells of the first set make any
//   numbersOf           every count that 21.3's rows use
//   rowsOf, verdictOf, brierOf   21.3's rows, the verdict, and 21.4's forecasts' Brier score (FETCH missed: FETCH's term alone, as 19's reader does)
//   canonicalCircuit, sha256, fetchCheck   FETCH (integrity)
// Per cell (21.2): a group's synapses over its number of typed cells, every cell counted whether or not it makes the synapse. RELAY and ESCAPE compare two such rates; they are computed here by
// cross-multiplying whole numbers (JO-B's x JO-A's cells against 10 x JO-A's x JO-B's cells), so a tie is a tie.
"use strict";
import { createHash } from "node:crypto";

/** Section 21's fixed choices. */
export const EAR = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 21, registeredAt: "a6d049ed7", amendedIn: "21.9", amendedAt: "f86c0ee7a",
        weighed: Object.freeze(["RELAY", "ESCAPE", "B-SPLIT", "IPSI"]), predicted: Object.freeze(["A-SPLIT", "NO-FEEDBACK", "NO-AB", "GF-IPSI", "A1", "ZHOU"]) }),
    prefixes: Object.freeze(["JO-", "pC1_"]),                                                                        // the fetch's cells (21.2): every type beginning with one of these ...
    types: Object.freeze(["CB1078", "CB1542", "SAD051_a", "SAD051_b", "DNp01", "AMMC-A1", "AVLP761m", "AVLP762m", "AVLP763m", "DNa02"]),   // ... and these types
    jo: "JO-", joA: "JO-A", joB: "JO-B", pc1: "pC1_",
    relay: Object.freeze(["CB1078", "CB1542", "SAD051_a", "SAD051_b"]),                                             // the four types the release calls aPN1 ("Vaughan 2014: aPN1"), all their cells (21.9), standing in for AMMC-B1
    gf: "DNp01", a1: "AMMC-A1", vpn1: Object.freeze(["AVLP761m", "AVLP762m", "AVLP763m"]), dna02: "DNa02",
    cells: Object.freeze({ joA: 50, joB: 88, relay: 24 }),                                                           // JO-A's and JO-B's: 21.1's counts; the song relay's: its four types' 24 cells (21.9)
    kim: Object.freeze({ traced: 45, joaOntoGf: 690, jobOntoGf: 251, joaOntoRelay: 3, jobOntoRelay: 587, perRelayCell: Object.freeze([140, 119, 107, 84, 137]),
        makers: Object.freeze({ joaRelay: 2, jobRelay: 21, joaGf: 14, jobGf: 24 }) }),                                // Table 9's totals; the makers, the agent's count of its rows
    bounds: Object.freeze({ relay: 10, escape: 1.5, ipsi: 0.95, aSplit: 10, feedbackMax: 5, abMax: 5, gfIpsi: 0.95, a1: 0.5, zhou: 10 }),
    forecasts: Object.freeze({ FETCH: 0.92, RELAY: 0.80, ESCAPE: 0.60, "B-SPLIT": 0.75, IPSI: 0.80, "A-SPLIT": 0.70, "NO-FEEDBACK": 0.85, "NO-AB": 0.75, "GF-IPSI": 0.85, A1: 0.60, ZHOU: 0.45,
        SUPPORTED: 0.37 }),
    tables: Object.freeze({                                                                                         // the release's flat tables, as vendor/male-cns/PROVENANCE.md records them
        url: "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/",
        annotations: Object.freeze({ file: "body-annotations-male-cns-v1.0-minconf-0.5.feather", sha256: "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2" }),
        weights: Object.freeze({ file: "connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather", sha256: "5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e", rows: 25568639 }),
        neurotransmitters: Object.freeze({ file: "body-neurotransmitters-male-cns-v1.0.feather", sha256: "95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621" }),
    }),
    files: Object.freeze({ circuit: "vendor/male-cns/ear-circuit.json", fetch: "brain/flyDay-stage12a.fetch.json", gfSigns: "vendor/male-cns/giant-fiber-input-signs.json" }),
    name: "the ear's first synapse: Johnston's organ onto the song relay (aPN1) and the Giant Fiber (fly day stage 12a)",
});

export const SIDES = Object.freeze(["L", "R"]);
export const TABLES = Object.freeze(["annotations", "weights", "neurotransmitters"]);
export const GROUPS = Object.freeze(["joA", "joB", "joOther", "relay", "gf", "a1", "vpn1", "pc1", "dna02"]);
const other = (s) => (s === "L" ? "R" : "L");
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The cells

/** Whether a type is a Johnston's organ type (begins "JO-"). */
export const isJo = (type) => typeof type === "string" && type.startsWith(EAR.jo);

/** A cell's side (21.2): a JO body's rootSide, any other cell's somaSide; "L" or "R", else null (none, "M", or anything else). */
export function sideOf(cell) {
    const s = isJo(cell.type) ? cell.rootSide : cell.somaSide;
    return s === "L" || s === "R" ? s : null;
}

/** A cell's group: joA, joB, joOther (any other JO type), relay, gf, a1, vpn1, pc1, dna02, or null (a cell the fetch took that no group holds). */
export function groupOf(type) {
    if (typeof type !== "string") return null;
    if (type.startsWith(EAR.joA)) return "joA";
    if (type.startsWith(EAR.joB)) return "joB";
    if (type.startsWith(EAR.jo)) return "joOther";
    if (EAR.relay.includes(type)) return "relay";
    if (type === EAR.gf) return "gf";
    if (type === EAR.a1) return "a1";
    if (EAR.vpn1.includes(type)) return "vpn1";
    if (type.startsWith(EAR.pc1)) return "pc1";
    if (type === EAR.dna02) return "dna02";
    return null;
}

/** A circuit's cells by group: { joA: [bodyId], ..., dna02: [bodyId], none: [bodyId], side: Map(bodyId -> "L" | "R" | null), type: Map(bodyId -> type) }, each list in the circuit's order. */
export function groupsOf(circuit) {
    if (!circuit || !Array.isArray(circuit.neurons) || !Array.isArray(circuit.edges)) throw new Error("flyEar.groupsOf: a circuit { neurons, edges }");
    const g = Object.fromEntries([...GROUPS, "none"].map((k) => [k, []])), side = new Map(), type = new Map();
    for (const c of circuit.neurons) {
        if (side.has(c.bodyId)) throw new Error(`flyEar.groupsOf: body ${c.bodyId} is in the circuit twice`);
        side.set(c.bodyId, sideOf(c)); type.set(c.bodyId, c.type);
        g[groupOf(c.type) ?? "none"].push(c.bodyId);
    }
    return { ...g, side, type };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The counts

/** The synapses from the cells `from` onto the cells `to` (lists or Sets of bodyIds), summed over a circuit's [pre, post, weight] edges. */
export function synOf(edges, from, to) {
    const a = from instanceof Set ? from : new Set(from), b = to instanceof Set ? to : new Set(to);
    let s = 0;
    for (const [pre, post, w] of edges) if (a.has(pre) && b.has(post)) s += w;
    return s;
}

/** How many of the cells `from` make at least one synapse onto the cells `to`. */
export function makersOf(edges, from, to) {
    const a = new Set(from), b = new Set(to), m = new Set();
    for (const [pre, post, w] of edges) if (a.has(pre) && b.has(post) && w > 0) m.add(pre);
    return m.size;
}

/** A share own / (own + cross), or null when there is none (or a side is missing). */
export const shareOf = (own, cross) => (own === null || cross === null || !(own + cross > 0) ? null : own / (own + cross));

/**
 * Every count 21.3's rows use: { cells: { group: n }, bySide: { group: { L, R, none } }, joaRelay, jobRelay, joaGf, jobGf, feedback, ab: { aOntoB, bOntoA, sum },
 * ipsi: { L: { own, cross }, R: {...} }, gfIpsi: [{ bodyId, side, own, cross }], a1: { joa, job }, zhou: { relayVpn1, vpn1Pc1 }, groups }.
 * IPSI's and GF-IPSI's JO cells are JO-A's and JO-B's with a side; a cell with none counts only in the pooled counts (21.2).
 */
export function numbersOf(circuit) {
    const G = groupsOf(circuit), E = circuit.edges, S = (a, b) => synOf(E, a, b), on = (ids, s) => ids.filter((b) => G.side.get(b) === s), joAB = [...G.joA, ...G.joB];
    const cells = Object.fromEntries(GROUPS.map((k) => [k, G[k].length]));
    const bySide = Object.fromEntries(GROUPS.map((k) => [k, { L: on(G[k], "L").length, R: on(G[k], "R").length, none: G[k].filter((b) => G.side.get(b) === null).length }]));
    const ipsi = Object.fromEntries(SIDES.map((s) => { const r = on(G.relay, s); return [s, { own: S(on(joAB, s), r), cross: S(on(joAB, other(s)), r) }]; }));
    const gfIpsi = G.gf.map((g) => { const s = G.side.get(g); return s === null ? { bodyId: g, side: null, own: null, cross: null } : { bodyId: g, side: s, own: S(on(joAB, s), [g]), cross: S(on(joAB, other(s)), [g]) }; });
    const aOntoB = S(G.joA, G.joB), bOntoA = S(G.joB, G.joA);
    return {
        cells, bySide,
        joaRelay: S(G.joA, G.relay), jobRelay: S(G.joB, G.relay), joaGf: S(G.joA, G.gf), jobGf: S(G.joB, G.gf),
        feedback: S([...G.relay, ...G.gf], joAB), ab: { aOntoB, bOntoA, sum: aOntoB + bOntoA },
        ipsi, gfIpsi, a1: { joa: S(G.joA, G.a1), job: S(G.joB, G.a1) }, zhou: { relayVpn1: S(G.relay, G.vpn1), vpn1Pc1: S(G.vpn1, G.pc1) },
        groups: G,
    };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The rows, the verdict, the Brier score

/** 21.3's rows from numbersOf's counts: { RELAY, ESCAPE, "B-SPLIT", IPSI, "A-SPLIT", "NO-FEEDBACK", "NO-AB", "GF-IPSI", A1, ZHOU }, each true (holds or came) or false. */
export function rowsOf(num) {
    const b = EAR.bounds, nA = num.cells.joA, nB = num.cells.joB, sh = (x, min) => x !== null && x >= min;
    return {
        // per cell: JO-B's synapses onto the relay / nB >= 10 x JO-A's / nA, and above 0
        RELAY: nA > 0 && nB > 0 && num.jobRelay > 0 && num.jobRelay * nA >= b.relay * num.joaRelay * nB,
        // per cell: JO-A's onto the GF / nA >= 1.5 x JO-B's / nB, and above 0
        ESCAPE: nA > 0 && nB > 0 && num.joaGf > 0 && num.joaGf * nB >= b.escape * num.jobGf * nA,
        "B-SPLIT": num.jobRelay > 0 && num.jobRelay >= num.jobGf,
        IPSI: SIDES.every((s) => sh(shareOf(num.ipsi[s].own, num.ipsi[s].cross), b.ipsi)),
        "A-SPLIT": num.joaGf >= b.aSplit * num.joaRelay,
        "NO-FEEDBACK": num.feedback <= b.feedbackMax,
        "NO-AB": num.ab.sum <= b.abMax,
        "GF-IPSI": num.gfIpsi.length > 0 && num.gfIpsi.every((g) => sh(shareOf(g.own, g.cross), b.gfIpsi)),
        A1: sh(shareOf(num.a1.joa, num.a1.job), b.a1),
        ZHOU: num.zhou.relayVpn1 >= b.zhou && num.zhou.vpn1Pc1 >= b.zhou,
    };
}

/** The verdict (21.3): FETCH missed: NOT WEIGHED; else SUPPORTED iff RELAY, ESCAPE, B-SPLIT and IPSI all hold; else NOT SUPPORTED. The predicted rows do not enter it. */
export const verdictOf = (fetchHeld, rows) => (!fetchHeld ? "NOT WEIGHED" : EAR.registration.weighed.every((k) => rows && rows[k] === true) ? "SUPPORTED" : "NOT SUPPORTED");

/** The Brier score of 21.4's forecasts: { score, n, terms: [{ row, p, o }] }. As 21.9 amends it: FETCH held, the ten rows and SUPPORTED (11 terms; FETCH is not forecast); FETCH missed, no score (null, no terms). */
export function brierOf(fetchHeld, rows, verdict) {
    const f = EAR.forecasts, R = EAR.registration;
    const terms = fetchHeld ? [...[...R.weighed, ...R.predicted].map((k) => ({ row: k, p: f[k], o: rows[k] ? 1 : 0 })), { row: "SUPPORTED", p: f.SUPPORTED, o: verdict === "SUPPORTED" ? 1 : 0 }] : [];
    return { score: terms.length ? terms.reduce((s, t) => s + (t.p - t.o) ** 2, 0) / terms.length : null, n: terms.length, terms };
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// FETCH (integrity)

/** A circuit's text without its fetchedAt (the extract writes the time it ran), as one canonical JSON string. */
export function canonicalCircuit(text) { const o = JSON.parse(text); delete o.fetchedAt; return JSON.stringify(o); }
export const sha256 = (s) => createHash("sha256").update(s).digest("hex");

/**
 * FETCH (integrity, 21.3): { held, checks: [{ name, held, detail }] }. circuitText: the committed circuit's text; record: the fetch's record (tools/flyEarFetch.mjs); gfSigns: giant-fiber-input-signs.json.
 * Registered (21.3): the three tables' sha256 against PROVENANCE.md's; the fetch run twice; every named type has a cell, and JO-A, JO-B and the song relay have 50, 88 and 17 (24, as 21.9 amends it); for each JO type, its
 * synapses onto each DNp01 against giant-fiber-input-signs.json's perGiantFiber, a type absent there giving none; the two DNp01s that file's. Added before the fetch (said in 21.7): all the weights'
 * rows read; the record stage 12a's; the committed circuit the extracts' circuit; its cells 21.2's selectors; that file made from the same three tables; every JO type there in the circuit.
 */
export function fetchCheck({ circuitText, record, gfSigns }) {
    const T = EAR.tables, checks = [], add = (name, held, detail = "") => checks.push({ name, held: !!held, detail });
    let c = null;
    try { c = JSON.parse(circuitText); } catch { c = null; }
    if (!c || !Array.isArray(c.neurons) || !Array.isArray(c.edges)) { add("the circuit is a circuit { neurons, edges }", false); return { held: false, checks }; }
    const src = c.sources || {}, rt = (record && record.tables) || {};
    for (const k of TABLES) {
        const s = src[k];
        add(`the circuit's ${k} table is PROVENANCE.md's${k === "weights" ? ", all its rows read" : ""}`, s && s.file === T[k].file && s.sha256 === T[k].sha256 && (k !== "weights" || s.rows === T.weights.rows),
            s ? `${s.file}, ${String(s.sha256).slice(0, 12)}...${k === "weights" ? ` (${s.rows} rows)` : ""}` : "none");
    }
    add("the fetch hashed the same three tables", TABLES.every((k) => rt[k] && rt[k].file === T[k].file && rt[k].sha256 === T[k].sha256), TABLES.map((k) => (rt[k] ? String(rt[k].sha256).slice(0, 12) : "none")).join(", "));
    add("the record is stage 12a's fetch", record && record.round === "fly-day-stage12a" && record.section === EAR.registration.section, record ? `${record.round}, section ${record.section}` : "none");
    const ex = record && Array.isArray(record.extracts) ? record.extracts : [], mine = sha256(canonicalCircuit(circuitText));
    add("the extract ran twice and gave the same circuit but for fetchedAt", ex.length === 2 && ex[0].canonical === ex[1].canonical, ex.map((e) => String(e.canonical).slice(0, 12)).join(" | "));
    add("the committed circuit is that circuit", ex.length === 2 && ex[0].canonical === mine, mine.slice(0, 12));
    add("its cells are 21.2's: the types beginning JO- or pC1_, and the ten types", eq(c.prefixes, EAR.prefixes) && eq(c.types, EAR.types), `${JSON.stringify(c.prefixes)} ${JSON.stringify(c.types)}`);
    const has = (p) => c.neurons.some(p), missing = [...EAR.types.filter((t) => !has((n) => n.type === t)), ...EAR.prefixes.filter((p) => !has((n) => typeof n.type === "string" && n.type.startsWith(p)))];
    add("every named type has a cell", missing.length === 0, missing.length ? `none for ${missing.join(", ")}` : "");
    const G = groupsOf(c);
    add("JO-A, JO-B and the song relay have 50, 88 and 24 cells (21.1; 21.9)", G.joA.length === EAR.cells.joA && G.joB.length === EAR.cells.joB && G.relay.length === EAR.cells.relay, `${G.joA.length}, ${G.joB.length}, ${G.relay.length}`);
    const gt = (gfSigns && gfSigns.tables) || {};
    add("giant-fiber-input-signs.json was made from the same three tables", TABLES.every((k) => gt[k] && gt[k].sha256 === T[k].sha256));
    const fileGfs = (gfSigns && Array.isArray(gfSigns.giantFibers) ? gfSigns.giantFibers.map((g) => g.bodyId) : []).sort((x, y) => x - y), mineGfs = [...G.gf].sort((x, y) => x - y);
    add("the two DNp01s are giant-fiber-input-signs.json's", fileGfs.length === 2 && eq(fileGfs, mineGfs), `${mineGfs.join(", ")} and ${fileGfs.join(", ")}`);
    const q3 = gfSigns && gfSigns.Q3 && Array.isArray(gfSigns.Q3.types) ? gfSigns.Q3.types : null;
    if (!q3) { add("each JO type's synapses onto each DNp01 are giant-fiber-input-signs.json's", false, "the file has no Q3.types"); return { held: false, checks }; }
    const byType = new Map(q3.map((x) => [x.type, x])), joTypes = [...new Set(c.neurons.filter((n) => isJo(n.type)).map((n) => n.type))].sort(), bad = [];
    for (const t of joTypes) {
        const ids = c.neurons.filter((n) => n.type === t).map((n) => n.bodyId), ref = byType.get(t);
        for (const g of fileGfs) if (synOf(c.edges, ids, [g]) !== (ref && ref.perGiantFiber ? ref.perGiantFiber[String(g)] ?? 0 : 0)) bad.push(`${t} onto ${g}`);
    }
    add("each JO type's synapses onto each DNp01 are giant-fiber-input-signs.json's (a type absent there gives none)", fileGfs.length === 2 && joTypes.length > 0 && bad.length === 0,
        bad.length ? `they differ for ${bad.slice(0, 6).join(", ")}${bad.length > 6 ? `, and ${bad.length - 6} more` : ""}` : `${joTypes.length} JO types`);
    const absent = q3.filter((x) => isJo(x.type) && !joTypes.includes(x.type)).map((x) => x.type);
    add("every JO type there is in the circuit", absent.length === 0, absent.join(", "));
    return { held: checks.every((x) => x.held), checks };
}
