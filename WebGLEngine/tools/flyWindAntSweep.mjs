// WebGLEngine/tools/flyWindAntSweep.mjs -- the sabotage sweep of stage 17a, wind from the antenna (brain/FLY_DAY_DEMO_WIP.md section 30): MUTANTS against the pure gate
// tools/ship/flyWindAnt-selfcheck.mjs. Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn the gate red.
//   node tools/flyWindAntSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants)] [--part i/k (every k-th mutant from the i-th, 1-based: k copies of the engine can
//   sweep at once, each its own)]
// THE GATE RUNS FIRST UNMUTATED: a gate that is red on its own would make every mutant red, so then no mutant is counted and the sweep fails; and a gate that skipped its python sections (no pyarrow)
// would not see the extract's mutants, so then too no mutant is counted.
// No mutant here can make the gate read the release's tables or vendor/male-cns/wind-outputs.json (not fetched when this was written): the gate gives every function its inputs, writes its made-up
// Feather tables in a temporary directory, and reads nothing of vendor/male-cns but PROVENANCE.md.
// LEFT OUT AS EQUAL: the ties in measuresOf's two sorts by name (the made-up world has no two types of the same synapse count); zeroSide's "none" key and zeroSign's "O" (every reader names the key);
// sideKey's fall-through for a side that is not L, R or M (the made-up world has no such cell, and the extract writes "none" itself); the `carried > 0` guard on the signs (a term is never negative, so
// a carrier with no term is a cell the loop has already skipped); and the extract's `if not sources: continue` (with no named cell the filter is empty and the pass writes the same file).
// Run it in a copy of the engine, as the other sweeps are.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyWindAnt-selfcheck.mjs");
const TM = "brain/flyWindAnt.mjs", AG = "tools/flyDayStage17Agg.mjs", FT = "tools/flyWindAntFetch.mjs", PY = "tools/maleCnsWindExtract.py";
export const MUTANTS = [
    // flyWindAnt: section 30's constants
    [TM, 'section: 30, registeredAt: "dcfc7fdcb"', 'section: 31, registeredAt: "dcfc7fdcb"'],
    [TM, 'section: 30, registeredAt: "dcfc7fdcb"', 'section: 30, registeredAt: "dcfc7fdca"'],
    [TM, 'rows: Object.freeze(["NAMED", "SIDES", "WIND-2", "SPLIT"])', 'rows: Object.freeze(["SIDES", "NAMED", "WIND-2", "SPLIT"])'],
    [TM, 'rows: Object.freeze(["NAMED", "SIDES", "WIND-2", "SPLIT"])', 'rows: Object.freeze(["NAMED", "SIDES", "WIND-2"])'],
    [TM, 'later: Object.freeze(["ESTIMATE", "FINDS"])', 'later: Object.freeze(["ESTIMATE"])'],
    [TM, 'papers: Object.freeze(["PAPER-JO", "PAPER-WALK"])', 'papers: Object.freeze(["PAPER-WALK", "PAPER-JO"])'],
    [TM, 'groups: Object.freeze(["WIND", "HEAR"])', 'groups: Object.freeze(["HEAR", "WIND"])'],
    [TM, 'groups: Object.freeze(["WIND", "HEAR"])', 'groups: Object.freeze(["WIND"])'],
    [TM, 'WIND: Object.freeze(["JO-C", "JO-E"]), HEAR: Object.freeze(["JO-A", "JO-B"])', 'WIND: Object.freeze(["JO-C", "JO-D"]), HEAR: Object.freeze(["JO-A", "JO-B"])'],
    [TM, 'WIND: Object.freeze(["JO-C", "JO-E"]), HEAR: Object.freeze(["JO-A", "JO-B"])', 'WIND: Object.freeze(["JO-C"]), HEAR: Object.freeze(["JO-A", "JO-B"])'],
    [TM, 'WIND: Object.freeze(["JO-C", "JO-E"]), HEAR: Object.freeze(["JO-A", "JO-B"])', 'WIND: Object.freeze(["JO-C", "JO-E"]), HEAR: Object.freeze(["JO-A", "JO-E"])'],
    [TM, 'WIND: "the wind cells of the ear (JO-C, JO-E)"', 'WIND: "the cells of the ear (JO-C, JO-E)"'],
    [TM, 'HEAR: "the hearing cells (JO-A, JO-B)"', 'HEAR: "the cells (JO-A, JO-B)"'],
    [TM, '    target: "DNa02",', '    target: "DNa01",'],
    [TM, 'reported: Object.freeze(["PFL3", "hDeltaC", "hDeltaK", "WPN"])', 'reported: Object.freeze(["PFL3", "hDeltaC", "WPN", "hDeltaK"])'],
    [TM, 'reported: Object.freeze(["PFL3", "hDeltaC", "hDeltaK", "WPN"])', 'reported: Object.freeze(["PFL3", "hDeltaC", "hDeltaK"])'],
    [TM, 'reportedRegistered: Object.freeze(["PFL3", "hDeltaC", "WPN"])', 'reportedRegistered: Object.freeze(["PFL3", "hDeltaC", "hDeltaK", "WPN"])'],
    [TM, 'reportedRegistered: Object.freeze(["PFL3", "hDeltaC", "WPN"])', 'reportedRegistered: Object.freeze(["PFL3", "hDeltaC"])'],
    [TM, 'reportedAdded: Object.freeze(["hDeltaK"])', 'reportedAdded: Object.freeze(["WPN"])'],
    [TM, 'reportedAdded: Object.freeze(["hDeltaK"])', 'reportedAdded: Object.freeze([])'],
    [TM, 'reportedAddedWhy: "the 2024 addendum says', 'reportedAddendumWhy: "the 2024 addendum says'],
    [TM, ' (added at the build, after 30.7; it is a reported group, never a row, so it changes no row, no bound and no forecast)"', ' (added at the build, after 30.7)"'],
    [TM, 'bounds: Object.freeze({ sidesMin: 0.8 })', 'bounds: Object.freeze({ sidesMin: 0.7 })'],
    [TM, 'bounds: Object.freeze({ sidesMin: 0.8 })', 'bounds: Object.freeze({ sidesMin: 0.9 })'],
    [TM, 'forecasts: Object.freeze({ FETCH: 0.90, NAMED: 0.70,', 'forecasts: Object.freeze({ FETCH: 0.95, NAMED: 0.70,'],
    [TM, 'forecasts: Object.freeze({ FETCH: 0.90, NAMED: 0.70,', 'forecasts: Object.freeze({ FETCH: 0.90, NAMED: 0.75,'],
    [TM, 'SIDES: 0.80, "WIND-2": 0.80, SPLIT: 0.65,', 'SIDES: 0.85, "WIND-2": 0.80, SPLIT: 0.65,'],
    [TM, 'SIDES: 0.80, "WIND-2": 0.80, SPLIT: 0.65,', 'SIDES: 0.80, "WIND-2": 0.85, SPLIT: 0.65,'],
    [TM, 'SIDES: 0.80, "WIND-2": 0.80, SPLIT: 0.65,', 'SIDES: 0.80, "WIND-2": 0.80, SPLIT: 0.60,'],
    [TM, 'ESTIMATE: 0.70, FINDS: 0.65, "PAPER-JO": 0.70, "PAPER-WALK": 0.85 })', 'ESTIMATE: 0.75, FINDS: 0.65, "PAPER-JO": 0.70, "PAPER-WALK": 0.85 })'],
    [TM, 'ESTIMATE: 0.70, FINDS: 0.65, "PAPER-JO": 0.70, "PAPER-WALK": 0.85 })', 'ESTIMATE: 0.70, FINDS: 0.60, "PAPER-JO": 0.70, "PAPER-WALK": 0.85 })'],
    [TM, 'ESTIMATE: 0.70, FINDS: 0.65, "PAPER-JO": 0.70, "PAPER-WALK": 0.85 })', 'ESTIMATE: 0.70, FINDS: 0.65, "PAPER-JO": 0.75, "PAPER-WALK": 0.85 })'],
    [TM, 'ESTIMATE: 0.70, FINDS: 0.65, "PAPER-JO": 0.70, "PAPER-WALK": 0.85 })', 'ESTIMATE: 0.70, FINDS: 0.65, "PAPER-JO": 0.70, "PAPER-WALK": 0.80 })'],
    [TM, 'needs: Object.freeze({ NAMED: Object.freeze([]), SIDES: Object.freeze(["WIND"]),', 'needs: Object.freeze({ NAMED: Object.freeze(["WIND"]), SIDES: Object.freeze(["WIND"]),'],
    [TM, '"WIND-2": Object.freeze(["WIND", "TARGET"]), SPLIT: Object.freeze(["WIND", "HEAR", "TARGET"]) })', '"WIND-2": Object.freeze(["WIND"]), SPLIT: Object.freeze(["WIND", "HEAR", "TARGET"]) })'],
    [TM, '"WIND-2": Object.freeze(["WIND", "TARGET"]), SPLIT: Object.freeze(["WIND", "HEAR", "TARGET"]) })', '"WIND-2": Object.freeze(["WIND", "TARGET"]), SPLIT: Object.freeze(["WIND", "TARGET"]) })'],
    [TM, 'antennae: Object.freeze({ degrees: 45, noise: 0.2, reportedNoise: 0.4 })', 'antennae: Object.freeze({ degrees: 30, noise: 0.2, reportedNoise: 0.4 })'],
    [TM, 'antennae: Object.freeze({ degrees: 45, noise: 0.2, reportedNoise: 0.4 })', 'antennae: Object.freeze({ degrees: 45, noise: 0.25, reportedNoise: 0.4 })'],
    [TM, 'antennae: Object.freeze({ degrees: 45, noise: 0.2, reportedNoise: 0.4 })', 'antennae: Object.freeze({ degrees: 45, noise: 0.2, reportedNoise: 0.5 })'],
    [TM, '    tables: Ear.EAR.tables,', '    tables: { ...Ear.EAR.tables },'],
    [TM, 'outputs: "vendor/male-cns/wind-outputs.json"', 'outputs: "vendor/male-cns/wind-output.json"'],
    [TM, 'fetch: "brain/flyDay-stage17.fetch.json"', 'fetch: "brain/flyDay-stage17a.fetch.json"'],
    [TM, 'circuit: Ear.EAR.files.circuit })', 'circuit: Ear.EAR.files.gfSigns })'],
    [TM, 'round: "fly-day-stage17",', 'round: "fly-day-stage17a",'],
    [TM, 'the turning descending neuron (fly day stage 17a, section 30)', 'the turning descending neuron (fly day stage 17a)'],
    [TM, '    top: 20,', '    top: 19,'],
    // the normal form and the match rule
    [TM, 'name.toUpperCase().replace(/[ \\-_]/g, "")', 'name.toUpperCase().replace(/[ \\-]/g, "")'],
    [TM, 'name.toUpperCase().replace(/[ \\-_]/g, "")', 'name.replace(/[ \\-_]/g, "")'],
    [TM, 'if (!n || !k || !n.startsWith(k)) return false;', 'if (!n || !k || !n.includes(k)) return false;'],
    [TM, 'if (!n || !k || !n.startsWith(k)) return false;', 'if (!n || !n.startsWith(k)) return false;'],
    [TM, 'return rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest);', 'return rest === "" || /^[A-Z]$/.test(rest);'],
    [TM, 'return rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest);', 'return rest === "" || /^[0-9]+$/.test(rest);'],
    [TM, 'return rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]$/.test(rest);', 'return rest === "" || /^[0-9]+$/.test(rest) || /^[A-Z]{1,2}$/.test(rest);'],
    [TM, 'export const groupsOf = (name) => WIND.groups.filter((G) => WIND.keys[G].some((k) => matchesKey(name, k)));',
        'export const groupsOf = (name) => WIND.groups.filter((G) => WIND.keys[G].some((k) => matchesKey(k, name)));'],
    [TM, 'export const typeKeyOf = (x) => (typeof x.type === "string" && x.type) || (typeof x.typePost === "string" && x.typePost) || "(untyped)";',
        'export const typeKeyOf = (x) => (typeof x.typePost === "string" && x.typePost) || (typeof x.type === "string" && x.type) || "(untyped)";'],
    // measuresOf
    [TM, 'for (const c of list) s[sideKey(c.side)] += 1;', 'for (const c of list) s[sideKey(c.side)] += 2;'],
    [TM, 'const ends = { TARGET: bodiesOf(targets) };', 'const ends = { TARGET: bodiesOf(middles) };'],
    [TM, 'for (const r of reportedIn) ends[r.key] = bodiesOf(Array.isArray(r.cells) ? r.cells : []);', 'for (const r of reportedIn) ends[r.key] = bodiesOf(targets);'],
    [TM, 'const w = onto.reduce((a, [p, v]) => a + (end.has(p) ? v : 0), 0);', 'const w = onto.reduce((a, [p, v]) => a + v, 0);'],
    [TM, 'const w = onto.reduce((a, [p, v]) => a + (end.has(p) ? v : 0), 0);', 'const w = onto.reduce((a, [p, v]) => a + (end.has(p) ? 1 : 0), 0);'],
    [TM, 'const input = Number.isFinite(x.inSynapses) ? x.inSynapses : 0;', 'const input = Number.isFinite(x.inSynapses) ? x.inSynapses : 1;'],
    [TM, 'const input = Number.isFinite(x.inSynapses) ? x.inSynapses : 0;', 'const input = Number.isFinite(x.inRows) ? x.inRows : 0;'],
    [TM, 'if (end.has(x.bodyId)) for (const s of Object.keys(give)) d1[sideKey(s)] += give[s];', 'if (end.has(x.bodyId)) for (const s of Object.keys(give)) d1[sideKey(s)] += 1;'],
    [TM, 'if (end.has(x.bodyId)) for (const s of Object.keys(give)) d1[sideKey(s)] += give[s];', 'if (!end.has(x.bodyId)) for (const s of Object.keys(give)) d1[sideKey(s)] += give[s];'],
    [TM, 'if (!w || input <= 0) continue;', 'if (!w) continue;'],
    [TM, 'if (!w || input <= 0) continue;', 'if (!w || input < 0) continue;'],
    [TM, 'for (const s of Object.keys(give)) { const term = (give[s] * w) / input; d2[sideKey(s)] += term; carried += term; }',
        'for (const s of Object.keys(give)) { const term = (give[s] * w); d2[sideKey(s)] += term; carried += term; }'],
    [TM, 'for (const s of Object.keys(give)) { const term = (give[s] * w) / input; d2[sideKey(s)] += term; carried += term; }',
        'for (const s of Object.keys(give)) { const term = (give[s] + w) / input; d2[sideKey(s)] += term; carried += term; }'],
    [TM, 'if (carried > 0) { signs[signOf(x.nt)] += carried; carriers += 1; }', 'if (carried > 0) { signs[signOf(x.nt)] += carried; carriers += 2; }'],
    [TM, 'if (carried > 0) { signs[signOf(x.nt)] += carried; carriers += 1; }', 'if (carried > 0) { signs[signOf(x.typePost)] += carried; carriers += 1; }'],
    [TM, 'return { d1: { ...d1, both: sum(d1) }, d2: { ...d2, both: sum(d2) }, signs, carriers };', 'return { d1: { ...d1, both: sum(d2) }, d2: { ...d2, both: sum(d2) }, signs, carriers };'],
    [TM, 'const list = G === "WIND" ? wind : hear;', 'const list = G === "WIND" ? hear : wind;'],
    [TM, 'measure(G === "WIND" ? "fromWind" : "fromHear", ends[k])', 'measure(G === "WIND" ? "fromHear" : "fromWind", ends[k])'],
    [TM, 'groups[G] = { named: list.length > 0,', 'groups[G] = { named: list.length >= 0,'],
    [TM, 'const bothWays = [...bodiesOf(wind)].filter((b) => bodiesOf(hear).has(b));', 'const bothWays = [...bodiesOf(wind)].filter((b) => !bodiesOf(hear).has(b));'],
    [TM, 'const hi = Math.max(l, r), lo = Math.min(l, r); return hi > 0 ? lo / hi : null;', 'const hi = Math.max(l, r), lo = Math.min(l, r); return hi > 0 ? hi / lo : null;'],
    [TM, 'const hi = Math.max(l, r), lo = Math.min(l, r); return hi > 0 ? lo / hi : null;', 'const hi = Math.max(l, r), lo = Math.min(l, r); return hi > 0 ? lo / hi : 1;'],
    [TM, 'const sidesShare = (s) => { const l = s.L, r = s.R;', 'const sidesShare = (s) => { const l = s.L + s.M, r = s.R;'],
    [TM, 'const byWind = middles.filter((x) => carried(x) > 0);', 'const byWind = middles.filter((x) => carried(x) >= 0);'],
    [TM, 'sort((a, b) => carried(b) - carried(a) || a.bodyId - b.bodyId)', 'sort((a, b) => carried(a) - carried(b) || a.bodyId - b.bodyId)'],
    [TM, 'at.synapses += carried(x); at.cells += 1;', 'at.synapses += carried(x); at.cells += 2;'],
    [TM, 'sort((a, b) => b.synapses - a.synapses || a.type.localeCompare(b.type)).slice(0, WIND.top)', 'sort((a, b) => a.synapses - b.synapses || a.type.localeCompare(b.type)).slice(0, WIND.top)'],
    [TM, 'named: { WIND: groups.WIND.named, HEAR: groups.HEAR.named, TARGET: targets.length > 0 }', 'named: { WIND: groups.WIND.named, HEAR: groups.HEAR.named, TARGET: middles.length > 0 }'],
    [TM, 'topInputTypes: Array.isArray(t.topInputTypes) ? t.topInputTypes.slice(0, WIND.top) : []', 'topInputTypes: Array.isArray(t.topInputTypes) ? t.topInputTypes.slice(0, 1) : []'],
    // rowsOf
    [TM, 'const need = (row) => WIND.needs[row].every((G) => M.named[G]);', 'const need = (row) => WIND.needs[row].some((G) => M.named[G]);'],
    [TM, 'NAMED: w.sides.L >= 1 && w.sides.R >= 1,', 'NAMED: w.sides.L >= 1 || w.sides.R >= 1,'],
    [TM, 'NAMED: w.sides.L >= 1 && w.sides.R >= 1,', 'NAMED: w.cells >= 1,'],
    [TM, 'SIDES: need("SIDES") ? share !== null && share >= WIND.bounds.sidesMin : null,', 'SIDES: need("SIDES") ? share !== null && share > WIND.bounds.sidesMin : null,'],
    [TM, 'SIDES: need("SIDES") ? share !== null && share >= WIND.bounds.sidesMin : null,', 'SIDES: share !== null && share >= WIND.bounds.sidesMin,'],
    [TM, '"WIND-2": need("WIND-2") ? w.onto.TARGET.d2.both > w.onto.TARGET.d1.both : null,', '"WIND-2": need("WIND-2") ? w.onto.TARGET.d2.both >= w.onto.TARGET.d1.both : null,'],
    [TM, '"WIND-2": need("WIND-2") ? w.onto.TARGET.d2.both > w.onto.TARGET.d1.both : null,', '"WIND-2": need("WIND-2") ? w.onto.TARGET.d1.both > w.onto.TARGET.d2.both : null,'],
    [TM, 'SPLIT: need("SPLIT") ? M.both === 0 && w.onto.TARGET.d2.both >= h.onto.TARGET.d2.both : null,', 'SPLIT: need("SPLIT") ? w.onto.TARGET.d2.both >= h.onto.TARGET.d2.both : null,'],
    [TM, 'SPLIT: need("SPLIT") ? M.both === 0 && w.onto.TARGET.d2.both >= h.onto.TARGET.d2.both : null,', 'SPLIT: need("SPLIT") ? M.both === 0 && w.onto.TARGET.d2.both > h.onto.TARGET.d2.both : null,'],
    [TM, 'SPLIT: need("SPLIT") ? M.both === 0 && w.onto.TARGET.d2.both >= h.onto.TARGET.d2.both : null,', 'SPLIT: need("SPLIT") ? M.both === 0 : null,'],
    // readingsOf
    [TM, '["NAMED", rows.NAMED, `the release names ${w.cells} wind cells', '["NAMED", rows.SIDES, `the release names ${w.cells} wind cells'],
    [TM, 'share === null ? "no wind cell is named, so there is no share"', 'share === null ? "there is no share"'],
    [TM, '`onto ${WIND.target}: two-step D2 ${n(w.onto.TARGET.d2.both)} against the direct D1 ${n(w.onto.TARGET.d1.both)}`',
        '`onto ${WIND.target}: two-step D2 ${n(w.onto.TARGET.d1.both)} against the direct D1 ${n(w.onto.TARGET.d2.both)}`'],
    [TM, '`${M.both} cells are in both groups; wind\'s D2 ${n(w.onto.TARGET.d2.both)} against hearing\'s ${n(h.onto.TARGET.d2.both)}`',
        '`${M.both} cells are in both groups; wind\'s D2 ${n(h.onto.TARGET.d2.both)} against hearing\'s ${n(w.onto.TARGET.d2.both)}`'],
    // brierOf
    [TM, 'const terms = [{ row: "FETCH", forecast: WIND.forecasts.FETCH, held: !!fetchHeld }];', 'const terms = [{ row: "FETCH", forecast: WIND.forecasts.FETCH, held: true }];'],
    [TM, 'if (fetchHeld && rows) for (const r of WIND.registration.rows)', 'if (rows) for (const r of WIND.registration.rows)'],
    [TM, 'if (rows[r] !== null && rows[r] !== undefined) terms.push({ row: r, forecast: WIND.forecasts[r], held: !!rows[r] });',
        'if (rows[r] !== undefined) terms.push({ row: r, forecast: WIND.forecasts[r], held: !!rows[r] });'],
    [TM, 'const brier = terms.reduce((a, t) => a + (t.forecast - (t.held ? 1 : 0)) ** 2, 0) / terms.length;',
        'const brier = terms.reduce((a, t) => a + Math.abs(t.forecast - (t.held ? 1 : 0)), 0) / terms.length;'],
    [TM, 'const brier = terms.reduce((a, t) => a + (t.forecast - (t.held ? 1 : 0)) ** 2, 0) / terms.length;',
        'const brier = terms.reduce((a, t) => a + (t.forecast - (t.held ? 1 : 0)) ** 2, 0) / (terms.length - 1);'],
    [TM, 'skipped: fetchHeld && rows ? WIND.registration.rows.filter((r) => rows[r] === null || rows[r] === undefined) : []',
        'skipped: fetchHeld && rows ? WIND.registration.rows.filter((r) => rows[r] === undefined) : []'],
    // fetchCheck
    [TM, 'const TABLE_NAMES = ["annotations", "weights", "neurotransmitters"];', 'const TABLE_NAMES = ["annotations", "weights"];'],
    [TM, 'add("wind-outputs.json parses", !!file && typeof file === "object", file ? "yes" : "no");', 'add("wind-outputs.json parses", true, file ? "yes" : "no");'],
    [TM, 'add("12a\'s circuit parses", !!circuit && typeof circuit === "object", circuit ? "yes" : "no");', 'add("12a\'s circuit parses", true, circuit ? "yes" : "no");'],
    [TM, 'if (!file || !record) return { held: false, checks, file, circuit };', 'if (!file) return { held: false, checks, file, circuit };'],
    [TM, 'if (!file || !record) return { held: false, checks, file, circuit };', 'if (!file || !record) return { held: true, checks, file, circuit };'],
    [TM, 'got.file === t.file && got.sha256 === t.sha256', 'got.sha256 === t.sha256'],
    [TM, 'got.file === t.file && got.sha256 === t.sha256', 'got.file === t.file'],
    [TM, '(src.weights || {}).rows === WIND.tables.weights.rows', '(src.weights || {}).rows >= 0'],
    [TM, 'const keysSame = (a, b) => Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i]);',
        'const keysSame = (a, b) => Array.isArray(a) && a.every((v, i) => v === b[i]);'],
    [TM, 'const keysSame = (a, b) => Array.isArray(a) && a.length === b.length && a.every((v, i) => v === b[i]);',
        'const keysSame = (a, b) => Array.isArray(a) && a.length === b.length && a.every((v) => b.includes(v));'],
    [TM, 'keysSame(file.windKeys, [...WIND.keys.WIND]) && keysSame(file.hearKeys, [...WIND.keys.HEAR]) && file.targetKey === WIND.target && keysSame(file.reportedKeys, [...WIND.reported])',
        'keysSame(file.hearKeys, [...WIND.keys.HEAR]) && file.targetKey === WIND.target && keysSame(file.reportedKeys, [...WIND.reported])'],
    [TM, 'keysSame(file.windKeys, [...WIND.keys.WIND]) && keysSame(file.hearKeys, [...WIND.keys.HEAR]) && file.targetKey === WIND.target && keysSame(file.reportedKeys, [...WIND.reported])',
        'keysSame(file.windKeys, [...WIND.keys.WIND]) && keysSame(file.hearKeys, [...WIND.keys.HEAR]) && file.targetKey === WIND.target'],
    [TM, 'keysSame(file.windKeys, [...WIND.keys.WIND]) && keysSame(file.hearKeys, [...WIND.keys.HEAR]) && file.targetKey === WIND.target && keysSame(file.reportedKeys, [...WIND.reported])',
        'keysSame(file.windKeys, [...WIND.keys.WIND]) && keysSame(file.hearKeys, [...WIND.keys.HEAR]) && normType(file.targetKey) === normType(WIND.target) && keysSame(file.reportedKeys, [...WIND.reported])'],
    [TM, 'r.round === WIND.round && r.section === WIND.registration.section', 'r.round === WIND.round'],
    [TM, 'r.round === WIND.round && r.section === WIND.registration.section', 'r.section === WIND.registration.section'],
    [TM, 'ex.length === 2 && ex.every((e) => typeof e.sha256 === "string" && e.sha256.length === 64)', 'ex.length >= 2 && ex.every((e) => typeof e.sha256 === "string" && e.sha256.length === 64)'],
    [TM, 'ex.length === 2 && ex.every((e) => typeof e.sha256 === "string" && e.sha256.length === 64)', 'ex.length === 2 && ex.every((e) => typeof e.sha256 === "string")'],
    [TM, '&& !!ex[0].canonical && ex[0].canonical === ex[1].canonical,', '&& ex[0].canonical === ex[1].canonical,'],
    [TM, '&& !!ex[0].canonical && ex[0].canonical === ex[1].canonical,', '&& !!ex[0].canonical,'],
    [TM, '!!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256 && r.outputs.sha256 === (ex[0] || {}).sha256',
        '!!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256'],
    [TM, '!!r.outputs && Ear.sha256(outputsText) === r.outputs.sha256 && r.outputs.sha256 === (ex[0] || {}).sha256',
        '!!r.outputs && r.outputs.sha256 === (ex[0] || {}).sha256'],
    [TM, 'TABLE_NAMES.every((k) => ((r.tables || {})[k] || {}).sha256 === (src[k] || {}).sha256)', 'TABLE_NAMES.some((k) => ((r.tables || {})[k] || {}).sha256 === (src[k] || {}).sha256)'],
    [TM, 'wind.every((x) => WIND.keys.WIND.some((k) => matchesKey(x.type, k))) && hear.every((x) => WIND.keys.HEAR.some((k) => matchesKey(x.type, k)))',
        'wind.every((x) => WIND.keys.WIND.some((k) => matchesKey(x.type, k)))'],
    [TM, 'wind.every((x) => WIND.keys.WIND.some((k) => matchesKey(x.type, k))) && hear.every((x) => WIND.keys.HEAR.some((k) => matchesKey(x.type, k)))',
        'wind.every((x) => WIND.keys.WIND.some((k) => matchesKey(x.type, k))) && hear.every((x) => WIND.keys.WIND.some((k) => matchesKey(x.type, k)))'],
    [TM, 'targets.every((t) => normType(t.type) === normType(WIND.target))', 'targets.every((t) => matchesKey(t.type, WIND.target))'],
    [TM, 'middles.every((x) => (Array.isArray(x.onto) ? x.onto : []).every(([p, w]) => ends.has(p) && w >= 1))', 'middles.every((x) => (Array.isArray(x.onto) ? x.onto : []).every(([p]) => ends.has(p)))'],
    [TM, 'middles.every((x) => (Array.isArray(x.onto) ? x.onto : []).every(([p, w]) => ends.has(p) && w >= 1))', 'middles.every((x) => (Array.isArray(x.onto) ? x.onto : []).every(([, w]) => w >= 1))'],
    [TM, 'middles.every((x) => sum(x.fromWind || {}) + sum(x.fromHear || {}) >= 1 && Number.isFinite(x.inSynapses) && x.inSynapses >= 0 && Number.isFinite(x.inRows))',
        'middles.every((x) => Number.isFinite(x.inSynapses) && x.inSynapses >= 0 && Number.isFinite(x.inRows))'],
    [TM, 'middles.every((x) => sum(x.fromWind || {}) + sum(x.fromHear || {}) >= 1 && Number.isFinite(x.inSynapses) && x.inSynapses >= 0 && Number.isFinite(x.inRows))',
        'middles.every((x) => sum(x.fromWind || {}) + sum(x.fromHear || {}) >= 1 && x.inSynapses >= 0 && Number.isFinite(x.inRows))'],
    [TM, 'middles.every((x) => sum(x.fromWind || {}) + sum(x.fromHear || {}) >= 1 && Number.isFinite(x.inSynapses) && x.inSynapses >= 0 && Number.isFinite(x.inRows))',
        'middles.every((x) => sum(x.fromWind || {}) + sum(x.fromHear || {}) >= 1 && Number.isFinite(x.inSynapses) && Number.isFinite(x.inRows))'],
    [TM, 'upwards(wind.map((x) => x.bodyId)) && upwards(hear.map((x) => x.bodyId)) && upwards(middles.map((x) => x.bodyId)) && upwards(targets.map((t) => t.bodyId))',
        'upwards(hear.map((x) => x.bodyId)) && upwards(middles.map((x) => x.bodyId)) && upwards(targets.map((t) => t.bodyId))'],
    [TM, 'upwards(wind.map((x) => x.bodyId)) && upwards(hear.map((x) => x.bodyId)) && upwards(middles.map((x) => x.bodyId)) && upwards(targets.map((t) => t.bodyId))',
        'upwards(wind.map((x) => x.bodyId)) && upwards(hear.map((x) => x.bodyId)) && upwards(targets.map((t) => t.bodyId))'],
    [TM, '&& middles.every((x) => upwards((Array.isArray(x.onto) ? x.onto : []).map(([p]) => p))), "");', '&& middles.every((x) => upwards((Array.isArray(x.onto) ? x.onto : []).map(([, w]) => w))), "");'],
    [TM, 'c.wind === wind.length && c.hear === hear.length && c.middles === middles.length && c.target === targets.length',
        'c.wind === wind.length && c.hear === hear.length && c.target === targets.length'],
    [TM, 'c.wind === wind.length && c.hear === hear.length && c.middles === middles.length && c.target === targets.length',
        'c.hear === hear.length && c.middles === middles.length && c.target === targets.length'],
    [TM, '&& c.both === wind.filter((x) => hear.some((y) => y.bodyId === x.bodyId)).length,', '&& c.both >= 0,'],
    [TM, '[...wind, ...hear].every((x) => (file.joTypes || []).some((j) => j.type === x.type))', '[...wind].every((x) => (file.joTypes || []).some((j) => j.type === x.type))'],
    [TM, 'add("the reported groups are this section\'s, in order", keysSame(reported.map((g) => g.key), [...WIND.reported])',
        'add("the reported groups are this section\'s, in order", keysSame(reported.map((g) => g.key), [...WIND.reportedRegistered])'],
    [TM, 'return { held: checks.every((c2) => c2.held), checks, file, circuit };', 'return { held: checks.some((c2) => c2.held), checks, file, circuit };'],
    [TM, 'const upwards = (xs) => xs.every((v, i) => i === 0 || xs[i - 1] < v);', 'const upwards = (xs) => xs.every((v, i) => i === 0 || xs[i - 1] <= v);'],
    // the reader
    [AG, 'const fetch = Wind.fetchCheck({ outputsText, record, circuitText });', 'const fetch = { held: true, checks: [] };'],
    [AG, 'if (!fetch.held) {', 'if (false) {'],
    [AG, 'const brier = Wind.brierOf(false, null);', 'const brier = Wind.brierOf(true, null);'],
    [AG, 'return { lines, rows: null, measures: null, brier, fetch };', 'return { lines, rows: {}, measures: null, brier, fetch };'],
    [AG, 'const M = Wind.measuresOf(file), rows = Wind.rowsOf(M), readings = Wind.readingsOf(M, rows);', 'const M = Wind.measuresOf(file), rows = Wind.rowsOf(M), readings = Wind.readingsOf(M, Wind.rowsOf(M));\n    rows.SPLIT = true;'],
    [AG, 'const brier = Wind.brierOf(true, rows);', 'const brier = Wind.brierOf(true, { ...rows, SPLIT: true });'],
    [AG, 'for (const [row, held, why] of readings) lines.push(`${row} (predicted) ${came(held)}: ${why}`);', 'for (const [row, , why] of readings) lines.push(`${row} (predicted) ${came(true)}: ${why}`);'],
    [AG, 'const came = (x) => (x === null ? "IS NOT WEIGHED" : x ? "CAME" : "DID NOT COME");', 'const came = (x) => (x === null ? "DID NOT COME" : x ? "CAME" : "IS NOT WEIGHED");'],
    [AG, 'from = W.reportedRegistered.includes(r.key) ? "30.2" : "added after 30.7"', 'from = W.reportedAdded.includes(r.key) ? "30.2" : "added after 30.7"'],
    [AG, 'lines.push(`  ${W.reportedAdded.join(" and ")} ${W.reportedAdded.length === 1 ? "is" : "are"} not 30.2\'s: ${W.reportedAddedWhy}`);', 'lines.push("  (the reported groups are above)");'],
    [AG, '` ${file.counts.rowsRead} rows read twice; fetched ${file.fetchedAt}`', '` ${file.counts.middles} rows read twice; fetched ${file.fetchedAt}`'],
    [AG, 'THE TARGET IS THIS TREE\'S CHOICE: 30.2 fixed ${W.target}', 'THE TARGET IS THE PAPERS\' CHOICE: 30.2 fixed ${W.target}'],
    [AG, 'these tables count CHEMICAL synapses only', 'these tables count every synapse'],
    [AG, '`  ${G} onto ${W.target}: D1 ${f3(t.d1.both)}', '`  ${G} onto ${W.target}: D1 ${f3(t.d2.both)}'],
    // the fetch tool
    [FT, 'const known = new Set(["--tables", "--python"]);', 'const known = new Set(["--tables", "--python", "--what"]);'],
    [FT, 'if (!tables || tables.startsWith("--") || !python || python.startsWith("--")', 'if (!tables || !python || python.startsWith("--")'],
    [FT, '"--wind", Wind.WIND.keys.WIND.join(","), "--hear", Wind.WIND.keys.HEAR.join(","), "--target", Wind.WIND.target,',
        '"--wind", Wind.WIND.keys.HEAR.join(","), "--hear", Wind.WIND.keys.WIND.join(","), "--target", Wind.WIND.target,'],
    [FT, '"--reported", Wind.WIND.reported.join(","), "--name", Wind.WIND.name, "--out", out]];', '"--reported", Wind.WIND.reportedRegistered.join(","), "--name", Wind.WIND.name, "--out", out]];'],
    [FT, '["-I", "tools/maleCnsWindExtract.py",', '["tools/maleCnsWindExtract.py",'],
    [FT, 'path.join(tables, T.annotations.file), "--weights", path.join(tables, T.weights.file)', 'path.join(tables, T.weights.file), "--weights", path.join(tables, T.annotations.file)'],
    // the extract (python)
    [PY, 'return "".join(c for c in str(name).upper() if c not in " -_") if name is not None else ""', 'return "".join(c for c in str(name).upper() if c not in " -") if name is not None else ""'],
    [PY, 'return "".join(c for c in str(name).upper() if c not in " -_") if name is not None else ""', 'return "".join(c for c in str(name) if c not in " -_") if name is not None else ""'],
    [PY, '    if not k or not n.startswith(k): return False', '    if not k or k not in n: return False'],
    [PY, '    return rest == "" or rest.isdigit() or (len(rest) == 1 and rest.isalpha())', '    return rest == "" or rest.isdigit()'],
    [PY, '    return rest == "" or rest.isdigit() or (len(rest) == 1 and rest.isalpha())', '    return rest == "" or rest.isdigit() or (len(rest) <= 2 and rest.isalpha())'],
    [PY, '    if not wind_keys: stop("give --wind")', '    if not wind_keys: pass'],
    [PY, '    if not hear_keys: stop("give --hear")', '    if not hear_keys: pass'],
    [PY, '    if not a.target.strip(): stop("give --target")', '    if not a.target: pass'],
    [PY, '    if not ann["bodyId"]: stop("the annotations hold no body")', '    if not ann["bodyId"]: pass'],
    [PY, '        return (t and ((isinstance(t[2], str) and t[2]) or (isinstance(t[3], str) and t[3]))) or "none"',
        '        return (t and ((isinstance(t[3], str) and t[3]) or (isinstance(t[2], str) and t[2]))) or "none"'],
    [PY, '        if isinstance(t, str) and norm(t).startswith("JO"):', '        if isinstance(t, str) and "JO" in norm(t):'],
    [PY, '        hit = (lambda t: any(norm(t) == norm(k) for k in ks)) if exact else (lambda t: any(matches(t, k) for k in ks))',
        '        hit = (lambda t: any(matches(t, k) for k in ks)) if exact else (lambda t: any(matches(t, k) for k in ks))'],
    [PY, '    target = group([a.target.strip()], exact=True)', '    target = group([a.target.strip()])'],
    [PY, '        if any(count.get(b, 0) > 1 for b in ids): stop(f"{name} is in the annotations twice")', '        if any(count.get(b, 0) > 2 for b in ids): stop(f"{name} is in the annotations twice")'],
    [PY, '    sources = sorted(set(wind) | set(hear))', '    sources = sorted(set(wind) & set(hear))'],
    [PY, '            if w is None or w < 1: stop("a row out of a group has a weight below 1")', '            if w is None: stop("a row out of a group has a weight below 1")'],
    [PY, '            if post in tpost and tpost[post] != t: stop("a middle cell\'s rows give two type_post")', '            if post in tpost and tpost[post] == t: stop("a middle cell\'s rows give two type_post")'],
    [PY, '                    at[g][side(pre)] = at[g].get(side(pre), 0) + w; pairs[g] += 1', '                    at[g][side(pre)] = at[g].get(side(pre), 0) + 1; pairs[g] += 1'],
    [PY, '    if seen == 0: stop("the weights table holds no row")', '    if seen < 0: stop("the weights table holds no row")'],
    [PY, '    if any(count.get(b, 0) > 1 for b in middles): stop("a middle cell is in the annotations twice")', '    if any(count.get(b, 0) > 9 for b in middles): stop("a middle cell is in the annotations twice")'],
    [PY, '    ends = sorted(set(target) | {b for ids in reported.values() for b in ids})', '    ends = sorted(set(target))'],
    [PY, '    watch = sorted(set(middles) | set(ends))', '    watch = sorted(set(middles))'],
    [PY, '            insyn[post] += w; inrows[post] += 1', '            insyn[post] += w; inrows[post] += w'],
    [PY, '                if pre in midset:', '                if pre not in midset:'],
    [PY, '                t = (rows[pre][0] if pre in rows else None) or "(untyped)"', '                t = (rows[pre][1] if pre in rows else None) or "(untyped)"'],
    [PY, '    want = pa.array(sorted(set(watch) | set(wind) | set(hear)), type=pa.int64())', '    want = pa.array(sorted(set(watch)), type=pa.int64())'],
    [PY, '        if b in nts: stop("a cell is in the transmitter table twice")', '        if b in nts: pass'],
    [PY, '                "fromWind": {s: at["wind"][s] for s in sorted(at["wind"])},', '                "fromWind": {s: at["hear"][s] for s in sorted(at["hear"])},'],
    [PY, '                "onto": sorted([p, w] for p, w in onto.get(b, {}).items())}', '                "onto": [[p, w] for p, w in onto.get(b, {}).items()]}'],
    [PY, '"both": len(set(wind) & set(hear))', '"both": len(set(wind) | set(hear))'],
    [PY, '"joTypes": [{"type": t, "cells": sum(s.values()), "sides": s} for t, s in sorted(jo_types.items())]',
        '"joTypes": [{"type": t, "cells": len(s), "sides": s} for t, s in sorted(jo_types.items())]'],
    [PY, '        "wind": [cell(b) for b in wind],', '        "wind": [cell(b) for b in sorted(wind, reverse=True)],'],
    [PY, '        "targets": [endcell(b) for b in target],', '        "targets": [cell(b) for b in target],'],
    [PY, '        "reported": [{"key": k, "cells": [endcell(b) for b in reported[k]]} for k in rep_keys],',
        '        "reported": [{"key": k, "cells": [endcell(b) for b in reported[k]]} for k in sorted(rep_keys)],'],
    [PY, '        "middles": [middle(b) for b in middles],', '        "middles": [middle(b) for b in sorted(middles, reverse=True)],'],
    [PY, '"topInputTypes": [[t, w] for t, w in sorted(endtypes.get(b, {}).items(), key=lambda kv: (-kv[1], kv[0]))][:TOP]',
        '"topInputTypes": [[t, w] for t, w in sorted(endtypes.get(b, {}).items(), key=lambda kv: (kv[1], kv[0]))][:TOP]'],
    [PY, 'f" {len(middles)} cells reached; {len(target)} target cells ({a.target.strip()}), {sum(len(v) for v in reported.values())} reported;"',
        'f" {len(middles)} cells reached; {len(target)} target cells ({a.target.strip()}), {len(reported)} reported;"'],
    [PY, 'f" {len(jo_types)} JO types in the annotations, of {seen} rows read twice")', 'f" {len(jo_types)} JO types in the annotations, of {len(middles)} rows read twice")'],
    [PY, '        json.dump(out, f, separators=(",", ":")); f.write("\\n")', '        json.dump(out, f, separators=(",", ":"))'],
    [PY, 'for k in range(reader.num_record_batches):\n        bt = reader.get_batch(k); seen += bt.num_rows', 'for k in range(reader.num_record_batches - 1):\n        bt = reader.get_batch(k); seen += bt.num_rows'],
    [PY, '    for k in range(reader.num_record_batches):\n        bt = reader.get_batch(k)\n        f = bt.filter(pc.is_in(bt.column("body_post"), value_set=watchset))',
        '    for k in range(reader.num_record_batches - 1):\n        bt = reader.get_batch(k)\n        f = bt.filter(pc.is_in(bt.column("body_post"), value_set=watchset))'],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const pi = process.argv.indexOf("--part"), part = pi >= 0 ? String(process.argv[pi + 1]).split("/").map(Number) : null;
if (part && !(part.length === 2 && part.every(Number.isInteger) && part[0] >= 1 && part[0] <= part[1])) { console.error("usage: --part i/k, 1 <= i <= k"); process.exit(2); }
const runGate = () => spawnSync(process.execPath, [GATE], { cwd: ENG, encoding: "utf8", timeout: 600000 });
const lastLine = (r) => ((r.stdout || "").trim().split("\n").filter((l) => /checks pass|FAIL/.test(l)).slice(-1)[0] || "").trim().slice(0, 160);
let green = 0, missing = 0, ran = 0, stalled = 0;
if (!dry) {
    const g0 = runGate();
    if (g0.status !== 0) { console.log(`  THE GATE IS RED UNMUTATED (${g0.status === null ? g0.signal || "no status" : "exit " + g0.status}): no mutant is counted   ${lastLine(g0)}`); process.exit(1); }
    if (/SKIP/.test(g0.stdout || "")) { console.log("  THE GATE SKIPPED A SECTION UNMUTATED (no pyarrow?): the extract's mutants would not be seen, so no mutant is counted"); process.exit(1); }
    console.log(`  the gate unmutated: green   ${lastLine(g0)}`);
}
MUTANTS.forEach(([rel, from, to], i) => {
    const id = `${i + 1}`;
    if (only && !only.has(id)) return;
    if (part && i % part[1] !== part[0] - 1) return;
    ran++;
    const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
    if (count !== 1) { missing++; console.log(`  M${id}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
    if (dry) return;
    fs.writeFileSync(f, orig.replace(from, () => to));
    try {
        // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep
        const r = runGate(), stall = r.status === null, red = !stall && r.status !== 0;
        if (stall) stalled++; else if (!red) green++;
        console.log(`  M${id}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 120)}`);
    } finally { fs.writeFileSync(f, orig); }
});
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gate was not run)`
    : `\n${ran - green - missing - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
