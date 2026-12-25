// WebGLEngine/brain/flyWindAnt.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWindAnt-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 30
// (committed at dcfc7fdcb, before this file existed; the four papers were read after that, 30.7, and changed no rule here).
//
// STAGE 17a: WIND FROM THE ANTENNA, THE WIRING. Does the release name the Johnston's organ cells that carry wind, as many on one side as the other, and do they reach DNa02 -- the turning descending
// neuron stage 4a already drives -- better through something than by themselves? Node only; pure: it reads no file.
//   WIND                         section 30's fixed choices: the three groups' keys and match rule, the steering target, the reported groups, the bounds, the forecasts, the tables and the files
//   normType, matchesKey         30.2's normal form of a type name (upper case, spaces, hyphens and underscores dropped) and its match: the key, the key and digits, or the key and one letter
//   signOf                       a middle cell's sign by its predicted transmitter: E (acetylcholine), I (GABA or glutamate), O (anything else, or none)
//   measuresOf                   D1 and D2 from each group onto the target and onto each reported group, the cells a side, and everything 30.3 reports
//   rowsOf, readingsOf, brierOf  30.3's rows for 17a (a row needing a group the release does not name is null: NOT WEIGHED) and 30.4's Brier over the rows that could be weighed
//   fetchCheck                   FETCH (integrity), with its cross-checks against the record and 12a's circuit
// The measure (30.2), 24.2's: D2(g → G) = Σ over every cell x that g reaches of w(g → x) × w(x → G) / in(x), where in(x) is x's input synapses in the table; a term with in(x) = 0 is 0. The unit is
// synapses onto G weighted by the share of x's input the group gives. D1(g → G) is the group's own synapses onto G's cells. Sums run over the file's order (by bodyId), so each run gives the same
// number. 30.3's rows: NAMED a wind cell on each side; SIDES the smaller side at least 0.8 of the larger; WIND-2 D2 > D1 onto the target; SPLIT no cell in both groups AND wind's D2 at least hearing's.
// 30.7 (the papers, read after the registration) puts PFL3 at the walking command where 30.2 fixed DNa02: PFL3 is one of the REPORTED groups here, measured beside the row and never a row.
"use strict";
import * as Ear from "./flyEar.mjs";
import * as Two from "./flyGfTwoStep.mjs";

/** Section 30's fixed choices. */
export const WIND = Object.freeze({
    registration: Object.freeze({
        note: "brain/FLY_DAY_DEMO_WIP.md", section: 30, registeredAt: "dcfc7fdcb",
        rows: Object.freeze(["NAMED", "SIDES", "WIND-2", "SPLIT"]),                                                   // 17a's rows, weighed in this read
        later: Object.freeze(["ESTIMATE", "FINDS"]),                                                                  // 17b's, weighed when the walk is run
        papers: Object.freeze(["PAPER-JO", "PAPER-WALK"]),                                                            // read in 30.7, scored apart
    }),
    groups: Object.freeze(["WIND", "HEAR"]),
    keys: Object.freeze({ WIND: Object.freeze(["JO-C", "JO-E"]), HEAR: Object.freeze(["JO-A", "JO-B"]) }),            // 30.2's keys, before normalising
    labels: Object.freeze({ WIND: "the wind cells of the ear (JO-C, JO-E)", HEAR: "the hearing cells (JO-A, JO-B)" }),
    target: "DNa02",                                                                                                  // matched EXACTLY: the normal form of the type is the key
    targetLabel: "the turning descending neuron (DNa02)",
    reported: Object.freeze(["PFL3", "hDeltaC", "hDeltaK", "WPN"]),                                                   // the reported-only groups, never a row: the three below plus the one added
    reportedRegistered: Object.freeze(["PFL3", "hDeltaC", "WPN"]),                                                    // 30.2's own three, registered at dcfc7fdcb before a page was read
    reportedAdded: Object.freeze(["hDeltaK"]),                                                                        // added at the build, after 30.7: the 2024 addendum says VT062617 may label
    reportedAddedWhy: "the 2024 addendum says the line the 2022 paper read as hDeltaC may label hDeltaK instead, so reporting hDeltaC alone would report the cell the addendum doubts"
        + " (added at the build, after 30.7; it is a reported group, never a row, so it changes no row, no bound and no forecast)",
    bounds: Object.freeze({ sidesMin: 0.8 }),
    forecasts: Object.freeze({ FETCH: 0.90, NAMED: 0.70, SIDES: 0.80, "WIND-2": 0.80, SPLIT: 0.65, ESTIMATE: 0.70, FINDS: 0.65, "PAPER-JO": 0.70, "PAPER-WALK": 0.85 }),
    needs: Object.freeze({ NAMED: Object.freeze([]), SIDES: Object.freeze(["WIND"]), "WIND-2": Object.freeze(["WIND", "TARGET"]), SPLIT: Object.freeze(["WIND", "HEAR", "TARGET"]) }),
    antennae: Object.freeze({ degrees: 45, noise: 0.2, reportedNoise: 0.4 }),                                          // 17b's wind sense, fixed in 30.2 before any page of the papers was read
    tables: Ear.EAR.tables,                                                                                           // 12a's three tables, as PROVENANCE.md records them
    files: Object.freeze({ outputs: "vendor/male-cns/wind-outputs.json", fetch: "brain/flyDay-stage17.fetch.json", circuit: Ear.EAR.files.circuit }),
    round: "fly-day-stage17",
    name: "where the ear's wind cells send, and what reaches the turning descending neuron (fly day stage 17a, section 30)",
    top: 20,
});

export const SIGNS = Two.SIGNS;
export const signOf = Two.signOf;

/** 30.2's normal form of a type name: upper case, with spaces, hyphens and underscores dropped. A name that is not a string is "". */
export const normType = (name) => (typeof name === "string" ? name.toUpperCase().replace(/[ \-_]/g, "") : "");

/** 30.2's match: the normal form is the key, or the key and digits, or the key and one letter that no letter follows. */
export function matchesKey(name, key) {
    const n = normType(name), k = normType(key);
    if (!n || !k || !n.startsWith(k)) return false;
    const rest = n.slice(k.length);
    return rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest);
}

/** The group (WIND or HEAR) a type name matches, or null. A name can match both: that is SPLIT's question. */
export const groupsOf = (name) => WIND.groups.filter((G) => WIND.keys[G].some((k) => matchesKey(name, k)));
/** A cell's type as the file keys it: its annotation's type, else the weights table's type_post, else "(untyped)". */
export const typeKeyOf = (x) => (typeof x.type === "string" && x.type) || (typeof x.typePost === "string" && x.typePost) || "(untyped)";

const SIDES = Object.freeze(["L", "R", "M", "none"]);
const zeroSide = () => ({ L: 0, R: 0, M: 0, none: 0 });
const zeroSign = () => ({ E: 0, I: 0, O: 0 });
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const sideKey = (s) => (SIDES.includes(s) ? s : "none");

/**
 * 30.2's measures from the extract's file: the cells each group has a side, D1 and D2 from each group onto the target and onto each reported group, and 30.3's reported items.
 * Every sum runs over the file's own order. A term whose middle cell has no input in the table is 0.
 */
export function measuresOf(file) {
    const wind = Array.isArray(file.wind) ? file.wind : [], hear = Array.isArray(file.hear) ? file.hear : [];
    const middles = Array.isArray(file.middles) ? file.middles : [], targets = Array.isArray(file.targets) ? file.targets : [];
    const reportedIn = Array.isArray(file.reported) ? file.reported : [];
    const cellsOf = (list) => { const s = zeroSide(); for (const c of list) s[sideKey(c.side)] += 1; return s; };
    const bodiesOf = (list) => new Set(list.map((c) => c.bodyId));

    const ends = { TARGET: bodiesOf(targets) };
    for (const r of reportedIn) ends[r.key] = bodiesOf(Array.isArray(r.cells) ? r.cells : []);

    /** D1 and D2 from one group onto one end set, by the sender's side and by the middle cell's sign. */
    const measure = (from, end) => {
        const d1 = zeroSide(), d2 = zeroSide(), signs = zeroSign();
        let carriers = 0;
        for (const x of middles) {
            const give = x[from] && typeof x[from] === "object" ? x[from] : {};
            const onto = Array.isArray(x.onto) ? x.onto : [];
            const w = onto.reduce((a, [p, v]) => a + (end.has(p) ? v : 0), 0);
            const input = Number.isFinite(x.inSynapses) ? x.inSynapses : 0;
            if (end.has(x.bodyId)) for (const s of Object.keys(give)) d1[sideKey(s)] += give[s];      // the group's own synapses onto an end cell
            if (!w || input <= 0) continue;
            let carried = 0;
            for (const s of Object.keys(give)) { const term = (give[s] * w) / input; d2[sideKey(s)] += term; carried += term; }
            if (carried > 0) { signs[signOf(x.nt)] += carried; carriers += 1; }
        }
        return { d1: { ...d1, both: sum(d1) }, d2: { ...d2, both: sum(d2) }, signs, carriers };
    };

    const groups = {};
    for (const G of WIND.groups) {
        const list = G === "WIND" ? wind : hear;
        groups[G] = { named: list.length > 0, cells: list.length, sides: cellsOf(list), onto: Object.fromEntries(Object.keys(ends).map((k) => [k, measure(G === "WIND" ? "fromWind" : "fromHear", ends[k])])) };
    }
    const bothWays = [...bodiesOf(wind)].filter((b) => bodiesOf(hear).has(b));
    const sidesShare = (s) => { const l = s.L, r = s.R; const hi = Math.max(l, r), lo = Math.min(l, r); return hi > 0 ? lo / hi : null; };

    // what 30.3 reports beside the rows
    const carried = (x) => (x.fromWind && typeof x.fromWind === "object" ? sum(x.fromWind) : 0);
    const byWind = middles.filter((x) => carried(x) > 0);
    const topMiddles = [...byWind].sort((a, b) => carried(b) - carried(a) || a.bodyId - b.bodyId).slice(0, WIND.top)
        .map((x) => ({ bodyId: x.bodyId, type: typeKeyOf(x), side: sideKey(x.side), fromWind: carried(x), input: x.inSynapses, sign: signOf(x.nt), onto: (Array.isArray(x.onto) ? x.onto : []).reduce((a, [p, v]) => a + (ends.TARGET.has(p) ? v : 0), 0) }));
    const typeTotals = new Map();
    for (const x of byWind) { const t = typeKeyOf(x); const at = typeTotals.get(t) || { type: t, synapses: 0, cells: 0 }; at.synapses += carried(x); at.cells += 1; typeTotals.set(t, at); }
    const topTypes = [...typeTotals.values()].sort((a, b) => b.synapses - a.synapses || a.type.localeCompare(b.type)).slice(0, WIND.top);

    return {
        groups, both: bothWays.length, bothBodies: bothWays,
        target: { named: targets.length > 0, cells: targets.length, list: targets.map((t) => ({ bodyId: t.bodyId, type: typeKeyOf(t), side: sideKey(t.side), input: t.inSynapses, nt: t.nt, topInputTypes: Array.isArray(t.topInputTypes) ? t.topInputTypes.slice(0, WIND.top) : [] })) },
        reported: reportedIn.map((r) => ({ key: r.key, cells: (Array.isArray(r.cells) ? r.cells : []).length, named: (Array.isArray(r.cells) ? r.cells : []).length > 0 })),
        sidesShare: { WIND: sidesShare(groups.WIND.sides), HEAR: sidesShare(groups.HEAR.sides) },
        middles: middles.length, topMiddles, topTypes,
        joTypes: Array.isArray(file.joTypes) ? file.joTypes : [],
        named: { WIND: groups.WIND.named, HEAR: groups.HEAR.named, TARGET: targets.length > 0 },
    };
}

/** 30.3's rows for 17a from the measures: true, false, or null where a group the row needs is not named (NOT WEIGHED). */
export function rowsOf(M) {
    const need = (row) => WIND.needs[row].every((G) => M.named[G]);
    const w = M.groups.WIND, h = M.groups.HEAR;
    const share = M.sidesShare.WIND;
    return {
        NAMED: w.sides.L >= 1 && w.sides.R >= 1,
        SIDES: need("SIDES") ? share !== null && share >= WIND.bounds.sidesMin : null,
        "WIND-2": need("WIND-2") ? w.onto.TARGET.d2.both > w.onto.TARGET.d1.both : null,
        SPLIT: need("SPLIT") ? M.both === 0 && w.onto.TARGET.d2.both >= h.onto.TARGET.d2.both : null,
    };
}

/** 30.3's readings in words, with the numbers each row stands on. */
export function readingsOf(M, rows) {
    const w = M.groups.WIND, h = M.groups.HEAR, share = M.sidesShare.WIND;
    const n = (x) => (x === null ? "none" : Number(x).toFixed(3));
    return [
        ["NAMED", rows.NAMED, `the release names ${w.cells} wind cells (L ${w.sides.L} + R ${w.sides.R}${w.sides.M ? ` + M ${w.sides.M}` : ""}) and ${h.cells} hearing cells`],
        ["SIDES", rows.SIDES, share === null ? "no wind cell is named, so there is no share" : `the smaller side is ${(100 * share).toFixed(1)}% of the larger (the bound is ${(100 * WIND.bounds.sidesMin).toFixed(0)}%)`],
        ["WIND-2", rows["WIND-2"], `onto ${WIND.target}: two-step D2 ${n(w.onto.TARGET.d2.both)} against the direct D1 ${n(w.onto.TARGET.d1.both)}`],
        ["SPLIT", rows.SPLIT, `${M.both} cells are in both groups; wind's D2 ${n(w.onto.TARGET.d2.both)} against hearing's ${n(h.onto.TARGET.d2.both)}`],
    ];
}

/** 30.4's Brier score over FETCH and the rows that could be weighed. The same shape stage 16's reader prints: { n, brier, terms, skipped }. */
export function brierOf(fetchHeld, rows) {
    const terms = [{ row: "FETCH", forecast: WIND.forecasts.FETCH, held: !!fetchHeld }];
    if (fetchHeld && rows) for (const r of WIND.registration.rows) if (rows[r] !== null && rows[r] !== undefined) terms.push({ row: r, forecast: WIND.forecasts[r], held: !!rows[r] });
    const brier = terms.reduce((a, t) => a + (t.forecast - (t.held ? 1 : 0)) ** 2, 0) / terms.length;
    return { n: terms.length, brier, terms, skipped: fetchHeld && rows ? WIND.registration.rows.filter((r) => rows[r] === null || rows[r] === undefined) : [] };
}

const TABLE_NAMES = ["annotations", "weights", "neurotransmitters"];                                 // the three tables themselves; WIND.tables also holds the release bucket's url

/** 30.2's FETCH (integrity): every check the read makes of the file, its record and the tables before one number of it is used. */
export function fetchCheck({ outputsText, record, circuitText }) {
    const checks = [];
    const add = (name, held, detail = "") => checks.push({ name, held: !!held, detail });
    let file = null, circuit = null;
    try { file = JSON.parse(outputsText); } catch { file = null; }
    try { circuit = JSON.parse(circuitText); } catch { circuit = null; }
    add("wind-outputs.json parses", !!file && typeof file === "object", file ? "yes" : "no");
    add("12a's circuit parses", !!circuit && typeof circuit === "object", circuit ? "yes" : "no");
    if (!file || !record) return { held: false, checks, file, circuit };
    const r = record, src = file.sources || {};
    for (const k of TABLE_NAMES) {
        const t = WIND.tables[k], got = src[k] || {};
        add(`the ${k} table is the release's (${t.file} ${t.sha256.slice(0, 8)})`, got.file === t.file && got.sha256 === t.sha256, `${got.file || "none"} ${(got.sha256 || "none").slice(0, 8)}`);
    }
    add(`the weights table's rows (${WIND.tables.weights.rows} of ${WIND.tables.weights.rows})`, (src.weights || {}).rows === WIND.tables.weights.rows, `${(src.weights || {}).rows}`);
    const keysSame = (a, b) => Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i]);
    add(`the file is this section's (${WIND.keys.WIND.join(", ")} onto ${WIND.target})`,
        keysSame(file.windKeys, [...WIND.keys.WIND]) && keysSame(file.hearKeys, [...WIND.keys.HEAR]) && file.targetKey === WIND.target && keysSame(file.reportedKeys, [...WIND.reported]),
        `${(file.windKeys || []).join("/")} ${file.targetKey}`);
    add(`the record is this section's (${WIND.round}, section ${WIND.registration.section})`, r.round === WIND.round && r.section === WIND.registration.section, `${r.round}, section ${r.section}`);
    // 30.2's rule is "the extract run twice and equal but for fetchedAt": the two runs' RAW hashes always differ, because each file carries the second it was written (29.8's fault, corrected in 29.9)
    const ex = Array.isArray(r.extracts) ? r.extracts : [];
    add("the extract ran twice and gave the same file but for fetchedAt", ex.length === 2 && ex.every((e) => typeof e.sha256 === "string" && e.sha256.length === 64)
        && !!ex[0].canonical && ex[0].canonical === ex[1].canonical, ex.map((e) => `${(e.sha256 || "").slice(0, 8)} (${(e.canonical || "none").slice(0, 8)})`).join(" and "));
    add("the file read here is the one the record names, and the first run's", !!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256 && r.outputs.sha256 === (ex[0] || {}).sha256,
        `${Ear.sha256(outputsText).slice(0, 8)} against ${((r.outputs || {}).sha256 || "none").slice(0, 8)}`);
    add("the record names the three tables the file does", TABLE_NAMES.every((k) => ((r.tables || {})[k] || {}).sha256 === (src[k] || {}).sha256), "");

    const wind = Array.isArray(file.wind) ? file.wind : [], hear = Array.isArray(file.hear) ? file.hear : [];
    const middles = Array.isArray(file.middles) ? file.middles : [], targets = Array.isArray(file.targets) ? file.targets : [];
    const reported = Array.isArray(file.reported) ? file.reported : [];
    const c = file.counts || {};
    add("every named cell's type matches the key its group is in", wind.every((x) => WIND.keys.WIND.some((k) => matchesKey(x.type, k))) && hear.every((x) => WIND.keys.HEAR.some((k) => matchesKey(x.type, k))),
        `${wind.length} wind, ${hear.length} hearing`);
    add(`every target cell's type is exactly ${WIND.target}`, targets.every((t) => normType(t.type) === normType(WIND.target)), `${targets.length} cells`);
    const ends = new Set([...targets.map((t) => t.bodyId), ...reported.flatMap((g) => (Array.isArray(g.cells) ? g.cells : []).map((x) => x.bodyId))]);
    add("every row a middle cell sends goes to a target or reported cell", middles.every((x) => (Array.isArray(x.onto) ? x.onto : []).every(([p, w]) => ends.has(p) && w >= 1)), `${ends.size} end cells`);
    add("every middle cell takes at least one synapse from a group, and its own input is counted",
        middles.every((x) => sum(x.fromWind || {}) + sum(x.fromHear || {}) >= 1 && Number.isFinite(x.inSynapses) && x.inSynapses >= 0 && Number.isFinite(x.inRows)), `${middles.length} middles`);
    add("the cells and their rows are sorted by bodyId", upwards(wind.map((x) => x.bodyId)) && upwards(hear.map((x) => x.bodyId)) && upwards(middles.map((x) => x.bodyId)) && upwards(targets.map((t) => t.bodyId))
        && middles.every((x) => upwards((Array.isArray(x.onto) ? x.onto : []).map(([p]) => p))), "");
    add("the counts are the file's own lists", c.wind === wind.length && c.hear === hear.length && c.middles === middles.length && c.target === targets.length
        && c.both === wind.filter((x) => hear.some((y) => y.bodyId === x.bodyId)).length, `${c.wind}/${c.hear}/${c.middles}`);
    add("the JO types the file lists hold every named cell's type", [...wind, ...hear].every((x) => (file.joTypes || []).some((j) => j.type === x.type)), `${(file.joTypes || []).length} types`);
    add("the reported groups are this section's, in order", keysSame(reported.map((g) => g.key), [...WIND.reported]), reported.map((g) => g.key).join("/"));
    return { held: checks.every((c2) => c2.held), checks, file, circuit };
}

const upwards = (xs) => xs.every((v, i) => i === 0 || xs[i - 1] < v);
